const menuOpenButton = document.querySelector("#menu-open-button");
const menuCloseButton = document.querySelector("#menu-close-button");

menuOpenButton.addEventListener("click", () =>{
  //visibilidade menu mobile
  document.body.classList.toggle("show-mobile-menu");
});

//Fechar o menu quando apertar no X
menuCloseButton.addEventListener("click", ()=> menuOpenButton.click());

//Fechar o menu quando clicar em um link
document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => document.body.classList.remove("show-mobile-menu"));
});

// ---- Cadastro ----
const supabaseClient = window.supabase.createClient(
  "https://ectooxhrrlkidbahwfuo.supabase.co",
  "sb_publishable_UjRxhumgOpwIYZSY1kY_lA_FvYrouiP",
  { auth: { persistSession: false } }
);

const formCadastro = document.querySelector("#form-cadastro");
const mensagemForm = document.querySelector("#mensagem-form");
const botaoEnviar = document.querySelector("#botao-enviar");

formCadastro.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const nome = document.querySelector("#nome").value.trim();
  const telefone = document.querySelector("#telefone").value.trim();
  const email = document.querySelector("#email").value.trim();
  const vaga = document.querySelector("#vaga").value;

  botaoEnviar.disabled = true;
  botaoEnviar.textContent = "Enviando...";

  try {
    const resultado = await supabaseClient
      .from("candidatos")
      .insert({ nome, telefone, email, CPF, cidade, vaga, aceitou:true });
    if (resultado.error) {
      console.error("Erro ao salvar:", resultado.error);
    }
  } catch (erro) {
    console.error("Erro de conexão:", erro);
  }

  const mensagem = "Olá, meu nome é " + nome + ".\n" +
    "Telefone: " + telefone + "\n" +
    "Email: " + email + "\n" +
    "Tenho interesse na vaga de: " + vaga;

  mensagemForm.textContent = "Cadastro enviado! Falta só tocar em enviar no WhatsApp.";
  window.location.href = "https://wa.me/559291719671?text=" + encodeURIComponent(mensagem);

  setTimeout(() => {
    botaoEnviar.disabled = false;
    botaoEnviar.textContent = "Enviar pelo WhatsApp";
  }, 2000);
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
    item.textContent = vaga.titulo;
    listaVagas.append(item);
  });

  const botao = document.createElement("a");
  botao.className = "botao-card";
  botao.href = "#cadastro";
  botao.textContent = "Quero me candidatar";

  info.append(nome, descricao, subtitulo, listaVagas, botao);
  cartao.append(info);
  return cartao;
}

async function carregarOportunidades() {
  const lista = document.querySelector("#lista-oportunidade");
  const aviso = document.querySelector("#oportunidades-aviso");
  const seletorVaga = document.querySelector("#vaga");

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
      return;
    }

    aviso.hidden = true;
    data.forEach((cidade) => lista.append(criarCartaoCidade(cidade)));

    // Preenche a lista de vagas do formulário de cadastro
    const opcoes = [];
    data.forEach((cidade) => {
      cidade.vagas.forEach((vaga) => {
        opcoes.push(vaga.titulo + " - " + cidade.nome + " (" + cidade.uf + ")");
      });
    });

    if (opcoes.length > 0) {
      seletorVaga.replaceChildren(new Option("Escolha uma vaga", ""));
      opcoes.forEach((texto) => seletorVaga.append(new Option(texto, texto)));
    }
  } catch (erro) {
    console.error("Erro ao carregar as oportunidades:", erro);
    aviso.textContent = "Não foi possível carregar as oportunidades agora. Fale com a gente pelo WhatsApp.";
    aviso.hidden = false;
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