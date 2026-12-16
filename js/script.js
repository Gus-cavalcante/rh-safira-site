// ---- Configurações do site (mude aqui, num lugar só) ----
const WHATSAPP_NUMERO = "559291719671";
const SUPABASE_URL = "https://ectooxhrrlkidbahwfuo.supabase.co";
const SUPABASE_CHAVE = "sb_publishable_UjRxhumgOpwIYZSY1kY_lA_FvYrouiP";

// ---- Menu do celular ----
const menuOpenButton = document.querySelector("#menu-open-button");
const menuCloseButton = document.querySelector("#menu-close-button");

menuOpenButton.addEventListener("click", () => {
  //visibilidade menu mobile
  document.body.classList.toggle("show-mobile-menu");
});

//Fechar o menu quando apertar no X
menuCloseButton.addEventListener("click", () => menuOpenButton.click());

//Fechar o menu quando clicar em um link
document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => document.body.classList.remove("show-mobile-menu"));
});

// ---- Conexão com o Supabase ----
const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_CHAVE,
  { auth: { persistSession: false } }
);

// ---- Cadastro ----
const formCadastro = document.querySelector("#form-cadastro");
const mensagemForm = document.querySelector("#mensagem-form");
const botaoEnviar = document.querySelector("#botao-enviar");
const linkWhatsappCadastro = document.querySelector("#link-whatsapp-cadastro");
const campoCpf = document.querySelector("#cpf");
const seletorCidade = document.querySelector("#cidade");
const seletorVaga = document.querySelector("#vaga");


let cidadesDisponiveis = [];

function apenasDigitos(texto) {
  return texto.replace(/\D/g, "");
}

// Coloca os pontos e o traço do CPF enquanto a pessoa digita
function formatarCpf(texto) {
  const digitos = apenasDigitos(texto).slice(0, 11);
  if (digitos.length > 9) {
    return digitos.slice(0, 3) + "." + digitos.slice(3, 6) + "." + digitos.slice(6, 9) + "-" + digitos.slice(9);
  }
  if (digitos.length > 6) {
    return digitos.slice(0, 3) + "." + digitos.slice(3, 6) + "." + digitos.slice(6);
  }
  if (digitos.length > 3) {
    return digitos.slice(0, 3) + "." + digitos.slice(3);
  }
  return digitos;
}

// Confere se o CPF é válido (dígitos verificadores)
function cpfValido(texto) {
  const digitos = apenasDigitos(texto);

  if (digitos.length !== 11 || /^(\d)\1{10}$/.test(digitos)) {
    return false;
  }

  for (let tamanho = 9; tamanho < 11; tamanho++) {
    let soma = 0;
    for (let i = 0; i < tamanho; i++) {
      soma += Number(digitos[i]) * (tamanho + 1 - i);
    }
    const digito = ((soma * 10) % 11) % 10;
    if (digito !== Number(digitos[tamanho])) {
      return false;
    }
  }

  return true;
}

campoCpf.addEventListener("input", () => {
  campoCpf.value = formatarCpf(campoCpf.value);
});

// Preenche as vagas de acordo com a cidade escolhida
function preencherVagas() {
  seletorVaga.replaceChildren();

  const cidade = cidadesDisponiveis.find((c) => String(c.id) === seletorCidade.value);

  if (!cidade) {
    seletorVaga.append(new Option("Escolha uma cidade primeiro", ""));
    seletorVaga.disabled = true;
    return;
  }

  seletorVaga.append(new Option("Escolha uma vaga", ""));
  cidade.vagas.forEach((vaga) => seletorVaga.append(new Option(vaga.titulo, vaga.titulo)));
  seletorVaga.disabled = false;
}

seletorCidade.addEventListener("change", preencherVagas);


// Esconde o link anterior quando o candidato altera os dados
function ocultarLinkWhatsapp() {
  linkWhatsappCadastro.hidden = true;
  linkWhatsappCadastro.removeAttribute("href");
}

formCadastro.addEventListener("input", ocultarLinkWhatsapp);
formCadastro.addEventListener("change", ocultarLinkWhatsapp);

// ---- Cadastro de candidatos ----

formCadastro.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  // Confere os campos obrigatórios
  if (!formCadastro.reportValidity()) {
    return;
  }

  ocultarLinkWhatsapp();

  // Coleta os dados
  const nome = document.querySelector("#nome").value.trim();

  const telefone = document.querySelector("#telefone").value.trim();

  const cpf = apenasDigitos(campoCpf.value);

  const email = document.querySelector("#email").value.trim();

  // Confere se a cidade realmente foi carregada
  const cidadeSelecionada = cidadesDisponiveis.find(
    (cidade) => String(cidade.id) === seletorCidade.value
  );

  // Confere se a vaga pertence à cidade escolhida
  const vagaSelecionada = cidadeSelecionada?.vagas.find(
    (vaga) => vaga.titulo === seletorVaga.value
  );

  if (!cidadeSelecionada || !vagaSelecionada) {
    mensagemForm.textContent =
      "Selecione novamente a cidade e a vaga desejada.";

    return;
  }

  if (!cpfValido(cpf)) {
    mensagemForm.textContent =
      "CPF inválido. Confira os números e tente novamente.";

    campoCpf.focus();

    return;
  }

  const cidade =
    cidadeSelecionada.nome + " (" + cidadeSelecionada.uf + ")";

  const vaga = vagaSelecionada.titulo;

  // Bloqueia novos cliques durante a gravação
  botaoEnviar.disabled = true;

  botaoEnviar.textContent = "Registrando...";

  mensagemForm.textContent =
    "Estamos registrando seu pré-cadastro...";

  try {

    // Registra os dados no Supabase
    const { error } = await supabaseClient
      .from("candidatos")
      .insert({
        nome,
        telefone,
        email,
        cpf,
        cidade,
        vaga,
        aceitou: true
      });

    // Se houver erro, interrompe o processo
    if (error) {
      throw error;
    }

    // Prepara a mensagem para o WhatsApp
    // O CPF não é incluído
    const mensagemWhatsApp = [
      "Olá, meu nome é " + nome + ".",
      "Telefone: " + telefone,
      "E-mail: " + email,
      "Tenho interesse na vaga de " + vaga + " em " + cidade + "."
    ].join("\n");

    const enderecoWhatsApp =
      "https://wa.me/" +
      WHATSAPP_NUMERO +
      "?text=" +
      encodeURIComponent(mensagemWhatsApp);

    // Libera o botão do WhatsApp somente após o sucesso
    linkWhatsappCadastro.href = enderecoWhatsApp;

    linkWhatsappCadastro.hidden = false;

    mensagemForm.textContent =
      "Pré-cadastro registrado! Para concluir o contato, " +
      "toque no botão abaixo, confira a mensagem no WhatsApp " +
      "e pressione Enviar.";

    // Limpa os campos após o registro confirmado
    formCadastro.reset();

    preencherVagas();

    botaoEnviar.textContent = "Registrar outro pré-cadastro";

  } catch (erro) {

    // Registra somente informações técnicas, sem imprimir os dados pessoais
    console.error(
      "Falha ao registrar pré-cadastro:",
      erro?.code || erro?.message || "Erro desconhecido"
    );

    mensagemForm.textContent =
      "Não foi possível confirmar o registro. " +
      "Confira com o RH se o cadastro já foi registrado antes de tentar novamente.";

    botaoEnviar.textContent = "Tentar novamente";

  } finally {

    // Libera o botão novamente
    botaoEnviar.disabled = false;

  }
});

// ---- Atendimento online ----
function linkTeamsValido(texto) {
  try {
    const url = new URL(texto);
    return url.protocol === "https:" &&
      (url.hostname === "teams.microsoft.com" || url.hostname === "teams.live.com");
  } catch (erro) {
    return false;
  }
}

async function carregarAtendimento() {
  const titulo = document.querySelector("#atendimento-titulo");
  const texto = document.querySelector("#atendimento-texto");
  const horario = document.querySelector("#atendimento-horario");
  const link = document.querySelector("#atendimento-link");
  const aviso = document.querySelector("#atendimento-aviso");

  try {
    const { data, error } = await supabaseClient
      .from("atendimento")
      .select("*")
      .eq("id", 1)
      .single();

    if (error || !data) {
      throw error || new Error("Sem dados");
    }

    titulo.textContent = data.titulo;
    texto.textContent = data.texto;

    if (data.horario) {
      horario.textContent = data.horario;
      horario.hidden = false;
    }

    if (data.ativo && linkTeamsValido(data.link_teams)) {
      link.href = data.link_teams;
      link.hidden = false;
    } else {
      aviso.hidden = false;
    }
  } catch (erro) {
    console.error("Erro ao carregar o atendimento:", erro);
    texto.textContent = "";
    aviso.hidden = false;
  }
}

carregarAtendimento();

// ---- Oportunidades ----
function criarCartaoCidade(cidade) {
  const cartao = document.createElement("li");
  cartao.className = "cidade-card";

  if (cidade.foto_url) {
    const foto = document.createElement("img");
    foto.className = "imagem-cidade";
    foto.src = cidade.foto_url;
    foto.alt = "Foto de " + cidade.nome;
    cartao.append(foto);
  }

  const info = document.createElement("div");
  info.className = "cidade-info";

  const nome = document.createElement("h3");
  nome.className = "cidade-nome";
  nome.textContent = cidade.nome + " ";
  const estado = document.createElement("span");
  estado.textContent = cidade.uf;
  nome.append(estado);

  const descricao = document.createElement("p");
  descricao.className = "cidade-descricao";
  descricao.textContent = cidade.descricao;

  const subtitulo = document.createElement("h4");
  subtitulo.textContent = "Vagas disponíveis";

  const listaVagas = document.createElement("ul");
  listaVagas.className = "vagas";
  cidade.vagas.forEach((vaga) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = "vaga.html?id=" + vaga.id;
    link.textContent = vaga.titulo;
    item.append(link);
    listaVagas.append(item);
  });

  const botao = document.createElement("a");
  botao.className = "botao-card";
  botao.href = "#cadastro";
  botao.textContent = "Quero me candidatar";
  // Já deixa a cidade escolhida no formulário de cadastro
  botao.addEventListener("click", () => {
    seletorCidade.value = String(cidade.id);
    preencherVagas();
  });

  const dica = document.createElement("p");
  dica.className = "dica-vagas";
  dica.textContent = "Toque em uma vaga para ver os detalhes.";

  info.append(nome, descricao, subtitulo, dica, listaVagas, botao);
  cartao.append(info);
  return cartao;
}

// Quando a pessoa vem da página de uma vaga (index.html?vaga=ID#cadastro),
// já deixa a cidade e a vaga escolhidas no formulário
function selecionarVagaDaUrl() {
  const idDaVaga = Number(new URLSearchParams(window.location.search).get("vaga"));
  if (!idDaVaga) return;

  const cidade = cidadesDisponiveis.find((c) => c.vagas.some((v) => v.id === idDaVaga));
  if (!cidade) return;

  seletorCidade.value = String(cidade.id);
  preencherVagas();
  seletorVaga.value = cidade.vagas.find((v) => v.id === idDaVaga).titulo;
  document.querySelector("#cadastro").scrollIntoView();
}

async function carregarOportunidades() {
  const lista = document.querySelector("#lista-oportunidade");
  const aviso = document.querySelector("#oportunidades-aviso");

  try {
    const { data, error } = await supabaseClient
      .from("cidades")
      .select("id, nome, uf, descricao, foto_url, vagas(id, titulo)")
      .eq("ativa", true)
      .order("ordem", { ascending: true })
      .order("nome", { ascending: true })
      .order("id", { referencedTable: "vagas", ascending: true });

    if (error) {
      throw error;
    }

    lista.replaceChildren();

    if (data.length === 0) {
      aviso.textContent = "No momento não há vagas abertas. Volte em breve ou fale com a gente pelo WhatsApp.";
      aviso.hidden = false;
      seletorCidade.replaceChildren(new Option("Nenhuma vaga aberta no momento", ""));
      return;
    }

    aviso.hidden = true;
    data.forEach((cidade) => lista.append(criarCartaoCidade(cidade)));

    // Preenche a lista de cidades do formulário (só as que têm vagas)
    cidadesDisponiveis = data.filter((cidade) => cidade.vagas.length > 0);
    seletorCidade.replaceChildren(new Option("Escolha uma cidade", ""));
    cidadesDisponiveis.forEach((cidade) => {
      seletorCidade.append(new Option(cidade.nome + " (" + cidade.uf + ")", String(cidade.id)));
    });
    preencherVagas();
    selecionarVagaDaUrl();
  } catch (erro) {
    console.error("Erro ao carregar as oportunidades:", erro);
    aviso.textContent = "Não foi possível carregar as oportunidades agora. Fale com a gente pelo WhatsApp.";
    aviso.hidden = false;
    seletorCidade.replaceChildren(new Option("Não foi possível carregar as cidades", ""));
  }
}

carregarOportunidades();

// ---- Ouvidoria ----
const formOuvidoria = document.querySelector("#form-ouvidoria");
const mensagemOuvidoria = document.querySelector("#mensagem-ouvidoria");
const botaoOuvidoria = document.querySelector("#botao-ouvidoria");

formOuvidoria.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  // Campo-armadilha: só robôs preenchem
  if (document.querySelector("#ouv-site").value !== "") {
    formOuvidoria.reset();
    mensagemOuvidoria.textContent = "Mensagem enviada. Obrigado!";
    return;
  }

  botaoOuvidoria.disabled = true;
  mensagemOuvidoria.textContent = "Enviando...";

  const { error } = await supabaseClient.from("ouvidoria").insert({
    tipo: document.querySelector("#ouv-tipo").value,
    nome: document.querySelector("#ouv-nome").value.trim() || null,
    contato: document.querySelector("#ouv-contato").value.trim() || null,
    mensagem: document.querySelector("#ouv-mensagem").value.trim()
  });

  botaoOuvidoria.disabled = false;

  if (error) {
    console.error("Erro ao enviar para a ouvidoria:", error);
    mensagemOuvidoria.textContent = "Não foi possível enviar agora. Tente de novo ou fale com a gente pelo WhatsApp.";
    return;
  }

  formOuvidoria.reset();
  mensagemOuvidoria.textContent = "Mensagem enviada! Obrigado por contribuir.";
});
