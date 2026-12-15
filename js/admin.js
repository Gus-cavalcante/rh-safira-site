const supabaseClient = window.supabase.createClient(
  "https://ectooxhrrlkidbahwfuo.supabase.co",
  "sb_publishable_UjRxhumgOpwIYZSY1kY_lA_FvYrouiP"
);

// ---- Elementos da tela de login e do painel ----
const telaLogin = document.querySelector("#tela-login");
const telaPainel = document.querySelector("#tela-painel");
const formLogin = document.querySelector("#form-login");
const botaoLogin = document.querySelector("#botao-login");
const mensagemLogin = document.querySelector("#mensagem-login");
const botaoSair = document.querySelector("#botao-sair");

// ---- Elementos do atendimento ----
const formAtendimento = document.querySelector("#form-atendimento");
const campoTitulo = document.querySelector("#at-titulo");
const campoTexto = document.querySelector("#at-texto");
const campoHorario = document.querySelector("#at-horario");
const campoLink = document.querySelector("#at-link");
const campoAtivo = document.querySelector("#at-ativo");
const botaoSalvar = document.querySelector("#botao-salvar");
const mensagemAtendimento = document.querySelector("#mensagem-atendimento");

// ---- Funções de apoio ----
function mostrarMensagem(elemento, texto, erro = false) {
  elemento.textContent = texto;
  elemento.classList.toggle("erro", erro);
}

function linkTeamsValido(texto) {
  try {
    const url = new URL(texto);
    return url.protocol === "https:" &&
      (url.hostname === "teams.microsoft.com" || url.hostname === "teams.live.com");
  } catch (erro) {
    return false;
  }
}

function formatarData(texto) {
  return texto ? new Date(texto).toLocaleString("pt-BR") : "";
}

// ---- Login e acesso ----
async function verificarAcesso() {
  const { data: { session } } = await supabaseClient.auth.getSession();

  if (!session) {
    telaPainel.hidden = true;
    telaLogin.hidden = false;
    return;
  }

  // Confere se esta pessoa está na lista de administradores
  const { data: admin, error } = await supabaseClient
    .from("admins")
    .select("user_id")
    .maybeSingle();

  if (error || !admin) {
    await supabaseClient.auth.signOut();
    telaPainel.hidden = true;
    telaLogin.hidden = false;
    mostrarMensagem(mensagemLogin, "Este usuário não tem permissão de administrador.", true);
    return;
  }

  telaLogin.hidden = true;
  telaPainel.hidden = false;
  carregarAtendimento();
  carregarCandidatos();
  carregarCidades();
  carregarOuvidoria();
}

formLogin.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  botaoLogin.disabled = true;
  mostrarMensagem(mensagemLogin, "Entrando...");

  const { error } = await supabaseClient.auth.signInWithPassword({
    email: document.querySelector("#login-email").value.trim(),
    password: document.querySelector("#login-senha").value
  });

  botaoLogin.disabled = false;

  if (error) {
    mostrarMensagem(mensagemLogin, "E-mail ou senha incorretos.", true);
    return;
  }

  formLogin.reset();
  mostrarMensagem(mensagemLogin, "");
  verificarAcesso();
});

botaoSair.addEventListener("click", async () => {
  await supabaseClient.auth.signOut();
  listaCandidatos.replaceChildren();
  candidatosCarregados = [];
  listaAdminCidades.replaceChildren();
  fecharFormularioCidade();
  listaOuvidoria.replaceChildren();
  verificarAcesso();
});

// ---- Atendimento online ----
async function carregarAtendimento() {
  const { data, error } = await supabaseClient
    .from("atendimento")
    .select("*")
    .eq("id", 1)
    .single();

  if (error || !data) {
    mostrarMensagem(mensagemAtendimento, "Não foi possível carregar os dados.", true);
    return;
  }

  campoTitulo.value = data.titulo || "";
  campoTexto.value = data.texto || "";
  campoHorario.value = data.horario || "";
  campoLink.value = data.link_teams || "";
  campoAtivo.checked = data.ativo;
}

formAtendimento.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const link = campoLink.value.trim();
  if (link && !linkTeamsValido(link)) {
    mostrarMensagem(mensagemAtendimento, "O link precisa ser um endereço https do Microsoft Teams.", true);
    return;
  }

  botaoSalvar.disabled = true;
  mostrarMensagem(mensagemAtendimento, "Salvando...");

  const { data, error } = await supabaseClient
    .from("atendimento")
    .update({
      titulo: campoTitulo.value.trim(),
      texto: campoTexto.value.trim(),
      horario: campoHorario.value.trim(),
      link_teams: link,
      ativo: campoAtivo.checked,
      atualizado_em: new Date().toISOString()
    })
    .eq("id", 1)
    .select();

  botaoSalvar.disabled = false;

  if (error || !data || data.length === 0) {
    mostrarMensagem(mensagemAtendimento, "Não foi possível salvar. Confira se você é administrador.", true);
    return;
  }

  mostrarMensagem(mensagemAtendimento, "Alterações salvas! O site já mostra a versão nova.");
});

// ---- Candidatos ----
const listaCandidatos = document.querySelector("#lista-candidatos");
const contagemCandidatos = document.querySelector("#contagem-candidatos");
const botaoAtualizar = document.querySelector("#botao-atualizar");
const botaoCsv = document.querySelector("#botao-csv");

let candidatosCarregados = [];

function criarCelula(texto) {
  const celula = document.createElement("td");
  celula.textContent = texto ?? "";
  return celula;
}

function textoAceite(valor) {
  if (valor === true) return "Sim";
  if (valor === false) return "Não";
  return "";
}

function formatarCpf(valor) {
  const texto = String(valor ?? "");
  const digitos = texto.replace(/\D/g, "");
  if (digitos.length !== 11) return texto;
  return digitos.slice(0, 3) + "." + digitos.slice(3, 6) + "." + digitos.slice(6, 9) + "-" + digitos.slice(9);
}

async function carregarCandidatos() {
  mostrarMensagem(contagemCandidatos, "Carregando...");

  const { data, error } = await supabaseClient
    .from("candidatos")
    .select("*")
    .order("criado_em", { ascending: false })
    .limit(500);

  if (error) {
    mostrarMensagem(contagemCandidatos, "Não foi possível carregar os candidatos.", true);
    return;
  }

  candidatosCarregados = data;
  listaCandidatos.replaceChildren();

  data.forEach((candidato) => {
    const linha = document.createElement("tr");
    linha.append(
      criarCelula(formatarData(candidato.criado_em)),
      criarCelula(candidato.nome),
      criarCelula(formatarCpf(candidato.cpf)),
      criarCelula(candidato.telefone),
      criarCelula(candidato.email),
      criarCelula(candidato.cidade),
      criarCelula(candidato.vaga),
      criarCelula(textoAceite(candidato.aceitou))
    );

    const celulaAcao = document.createElement("td");
    const botaoApagar = document.createElement("button");
    botaoApagar.type = "button";
    botaoApagar.className = "botao-apagar";
    botaoApagar.textContent = "Apagar";
    botaoApagar.addEventListener("click", () => apagarCandidato(candidato));
    celulaAcao.append(botaoApagar);
    linha.append(celulaAcao);

    listaCandidatos.append(linha);
  });

  let resumo = data.length + " candidato(s), do mais recente para o mais antigo.";
  if (data.length === 500) {
    resumo += " Mostrando só os 500 mais recentes.";
  }
  mostrarMensagem(contagemCandidatos, resumo);
}

async function apagarCandidato(candidato) {
  const confirmado = confirm("Apagar o cadastro de " + candidato.nome + "? Esta ação não pode ser desfeita.");
  if (!confirmado) return;

  const { data, error } = await supabaseClient
    .from("candidatos")
    .delete()
    .eq("id", candidato.id)
    .select();

  if (error || !data || data.length === 0) {
    mostrarMensagem(contagemCandidatos, "Não foi possível apagar. Confira se você é administrador.", true);
    return;
  }

  carregarCandidatos();
}

function celulaCsv(valor) {
  let texto = String(valor ?? "");
  // Evita que a planilha trate o texto como fórmula
  if (/^[=+\-@]/.test(texto)) {
    texto = "'" + texto;
  }
  return '"' + texto.replace(/"/g, '""') + '"';
}

function exportarCsv() {
  if (candidatosCarregados.length === 0) {
    mostrarMensagem(contagemCandidatos, "Não há candidatos para exportar.", true);
    return;
  }

  const cabecalho = ["Data", "Nome", "CPF", "Telefone", "E-mail", "Cidade", "Vaga", "Aceite"];
  const linhas = candidatosCarregados.map((c) =>
    [formatarData(c.criado_em), c.nome, formatarCpf(c.cpf), c.telefone, c.email, c.cidade, c.vaga, textoAceite(c.aceitou)]
      .map(celulaCsv)
      .join(",")
  );

  const conteudo = "\uFEFF" + [cabecalho.map(celulaCsv).join(","), ...linhas].join("\n");
  const arquivo = new Blob([conteudo], { type: "text/csv;charset=utf-8;" });
  const endereco = URL.createObjectURL(arquivo);

  const link = document.createElement("a");
  link.href = endereco;
  link.download = "candidatos-" + new Date().toISOString().slice(0, 10) + ".csv";
  link.click();
  URL.revokeObjectURL(endereco);
}

botaoAtualizar.addEventListener("click", carregarCandidatos);
botaoCsv.addEventListener("click", exportarCsv);

// ---- Oportunidades: cidades, vagas e fotos ----
const listaAdminCidades = document.querySelector("#lista-admin-cidades");
const mensagemCidades = document.querySelector("#mensagem-cidades");
const botaoNovaCidade = document.querySelector("#botao-nova-cidade");

const formCidade = document.querySelector("#form-cidade");
const tituloFormCidade = document.querySelector("#titulo-form-cidade");
const campoCidadeNome = document.querySelector("#cidade-nome");
const campoCidadeUf = document.querySelector("#cidade-uf");
const campoCidadeDescricao = document.querySelector("#cidade-descricao");
const campoCidadeOrdem = document.querySelector("#cidade-ordem");
const campoCidadeFoto = document.querySelector("#cidade-foto");
const campoCidadeAtiva = document.querySelector("#cidade-ativa");
const previaFoto = document.querySelector("#previa-foto");
const botaoSalvarCidade = document.querySelector("#botao-salvar-cidade");
const botaoCancelarCidade = document.querySelector("#botao-cancelar-cidade");
const mensagemFormCidade = document.querySelector("#mensagem-form-cidade");

const blocoVagas = document.querySelector("#bloco-vagas");
const listaAdminVagas = document.querySelector("#lista-admin-vagas");
const campoNovaVaga = document.querySelector("#nova-vaga-titulo");
const botaoAdicionarVaga = document.querySelector("#botao-adicionar-vaga");
const mensagemVagas = document.querySelector("#mensagem-vagas");

const PREFIXO_STORAGE = "/storage/v1/object/public/cidades/";

let cidadesCarregadas = [];
let cidadeEmEdicao = null;

// --- Fotos ---
function reduzirImagem(arquivo, larguraMaxima = 1000) {
  return new Promise((resolve, reject) => {
    const imagem = new Image();
    const endereco = URL.createObjectURL(arquivo);

    imagem.onload = () => {
      const escala = Math.min(1, larguraMaxima / imagem.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(imagem.width * escala);
      canvas.height = Math.round(imagem.height * escala);

      const contexto = canvas.getContext("2d");
      contexto.fillStyle = "#ffffff";
      contexto.fillRect(0, 0, canvas.width, canvas.height);
      contexto.drawImage(imagem, 0, 0, canvas.width, canvas.height);

      URL.revokeObjectURL(endereco);
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("Não foi possível reduzir a imagem."))),
        "image/jpeg",
        0.82
      );
    };

    imagem.onerror = () => {
      URL.revokeObjectURL(endereco);
      reject(new Error("O arquivo escolhido não é uma imagem válida."));
    };

    imagem.src = endereco;
  });
}

function caminhoNoStorage(url) {
  if (!url || !url.includes(PREFIXO_STORAGE)) return null;
  return decodeURIComponent(url.split(PREFIXO_STORAGE)[1].split("?")[0]);
}

async function enviarFoto(arquivo) {
  if (!arquivo.type.startsWith("image/")) {
    throw new Error("Escolha um arquivo de imagem.");
  }

  const imagem = await reduzirImagem(arquivo);
  const caminho = Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ".jpg";

  const { error } = await supabaseClient.storage
    .from("cidades")
    .upload(caminho, imagem, { contentType: "image/jpeg" });

  if (error) throw error;

  return supabaseClient.storage.from("cidades").getPublicUrl(caminho).data.publicUrl;
}

async function apagarFotoDoStorage(url) {
  const caminho = caminhoNoStorage(url);
  if (!caminho) return;

  const { error } = await supabaseClient.storage.from("cidades").remove([caminho]);
  if (error) console.error("Erro ao apagar a foto:", error);
}

campoCidadeFoto.addEventListener("change", () => {
  const arquivo = campoCidadeFoto.files[0];
  if (!arquivo) return;
  previaFoto.src = URL.createObjectURL(arquivo);
  previaFoto.hidden = false;
});

// --- Lista de cidades ---
async function carregarCidades() {
  const { data, error } = await supabaseClient
    .from("cidades")
    .select("*, vagas(*)")
    .order("ordem", { ascending: true })
    .order("nome", { ascending: true })
    .order("id", { referencedTable: "vagas", ascending: true });

  if (error) {
    mostrarMensagem(mensagemCidades, "Não foi possível carregar as cidades.", true);
    return;
  }

  cidadesCarregadas = data;
  mostrarMensagem(mensagemCidades, data.length + " cidade(s) cadastrada(s).");
  listaAdminCidades.replaceChildren();

  data.forEach((cidade) => {
    const item = document.createElement("li");
    item.className = "item-cidade";

    if (cidade.foto_url) {
      const foto = document.createElement("img");
      foto.src = cidade.foto_url;
      foto.alt = "";
      item.append(foto);
    } else {
      const vazio = document.createElement("div");
      vazio.className = "sem-foto";
      item.append(vazio);
    }

    const dados = document.createElement("div");
    dados.className = "dados";
    const nome = document.createElement("strong");
    nome.textContent = cidade.nome + " (" + cidade.uf + ")";
    const detalhe = document.createElement("small");
    detalhe.textContent = (cidade.ativa ? "Ativa" : "Desativada") + " · " + cidade.vagas.length + " vaga(s)";
    dados.append(nome, detalhe);

    const botaoEditar = document.createElement("button");
    botaoEditar.type = "button";
    botaoEditar.className = "botao-mini";
    botaoEditar.textContent = "Editar";
    botaoEditar.addEventListener("click", () => abrirFormularioCidade(cidade));

    const botaoApagar = document.createElement("button");
    botaoApagar.type = "button";
    botaoApagar.className = "botao-mini perigo";
    botaoApagar.textContent = "Apagar";
    botaoApagar.addEventListener("click", () => apagarCidade(cidade));

    item.append(dados, botaoEditar, botaoApagar);
    listaAdminCidades.append(item);
  });
}

// --- Formulário da cidade ---
function abrirFormularioCidade(cidade) {
  fecharFormularioVaga();
  cidadeEmEdicao = cidade;
  formCidade.reset();
  campoCidadeFoto.value = "";
  mostrarMensagem(mensagemFormCidade, "");

  if (cidade) {
    tituloFormCidade.textContent = "Editar cidade";
    campoCidadeNome.value = cidade.nome;
    campoCidadeUf.value = cidade.uf;
    campoCidadeDescricao.value = cidade.descricao || "";
    campoCidadeOrdem.value = cidade.ordem;
    campoCidadeAtiva.checked = cidade.ativa;
    previaFoto.src = cidade.foto_url || "";
    previaFoto.hidden = !cidade.foto_url;
  } else {
    tituloFormCidade.textContent = "Nova cidade";
    campoCidadeAtiva.checked = true;
    campoCidadeOrdem.value = cidadesCarregadas.length + 1;
    previaFoto.hidden = true;
  }

  formCidade.hidden = false;
  desenharVagas();
  formCidade.scrollIntoView({ behavior: "smooth", block: "start" });
}

function fecharFormularioCidade() {
  fecharFormularioVaga();
  cidadeEmEdicao = null;
  formCidade.hidden = true;
  blocoVagas.hidden = true;
}

botaoNovaCidade.addEventListener("click", () => abrirFormularioCidade(null));
botaoCancelarCidade.addEventListener("click", fecharFormularioCidade);

formCidade.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  botaoSalvarCidade.disabled = true;
  mostrarMensagem(mensagemFormCidade, "Salvando...");

  let fotoNovaUrl = null;

  try {
    const arquivo = campoCidadeFoto.files[0];
    const fotoAntiga = cidadeEmEdicao ? cidadeEmEdicao.foto_url : null;
    let fotoUrl = fotoAntiga;

    if (arquivo) {
      fotoNovaUrl = await enviarFoto(arquivo);
      fotoUrl = fotoNovaUrl;
    }

    const dados = {
      nome: campoCidadeNome.value.trim(),
      uf: campoCidadeUf.value.trim().toUpperCase(),
      descricao: campoCidadeDescricao.value.trim(),
      ordem: Number(campoCidadeOrdem.value) || 0,
      ativa: campoCidadeAtiva.checked,
      foto_url: fotoUrl
    };

    const consulta = cidadeEmEdicao
      ? supabaseClient.from("cidades").update(dados).eq("id", cidadeEmEdicao.id)
      : supabaseClient.from("cidades").insert(dados);

    const { data, error } = await consulta.select().single();

    if (error || !data) {
      throw error || new Error("Sem resposta do banco.");
    }

    if (fotoNovaUrl && fotoAntiga) {
      await apagarFotoDoStorage(fotoAntiga);
    }

    await carregarCidades();
    cidadeEmEdicao = cidadesCarregadas.find((c) => c.id === data.id) || data;
    campoCidadeFoto.value = "";
    tituloFormCidade.textContent = "Editar cidade";
    desenharVagas();
    mostrarMensagem(mensagemFormCidade, "Cidade salva! O site já mostra a versão nova.");
  } catch (erro) {
    console.error("Erro ao salvar a cidade:", erro);
    if (fotoNovaUrl) {
      await apagarFotoDoStorage(fotoNovaUrl);
    }
    mostrarMensagem(mensagemFormCidade, "Não foi possível salvar. Confira os dados e se você é administrador.", true);
  }

  botaoSalvarCidade.disabled = false;
});

async function apagarCidade(cidade) {
  const confirmado = confirm(
    "Apagar a cidade " + cidade.nome + " e todas as vagas dela? Esta ação não pode ser desfeita."
  );
  if (!confirmado) return;

  const { data, error } = await supabaseClient
    .from("cidades")
    .delete()
    .eq("id", cidade.id)
    .select();

  if (error || !data || data.length === 0) {
    mostrarMensagem(mensagemCidades, "Não foi possível apagar. Confira se você é administrador.", true);
    return;
  }

  await apagarFotoDoStorage(cidade.foto_url);

  if (cidadeEmEdicao && cidadeEmEdicao.id === cidade.id) {
    fecharFormularioCidade();
  }

  carregarCidades();
}

// --- Vagas ---
function desenharVagas() {
  listaAdminVagas.replaceChildren();
  mostrarMensagem(mensagemVagas, "");

  if (!cidadeEmEdicao || !cidadeEmEdicao.id) {
    blocoVagas.hidden = true;
    return;
  }

  blocoVagas.hidden = false;

  if (cidadeEmEdicao.vagas.length === 0) {
    mostrarMensagem(mensagemVagas, "Nenhuma vaga ainda. Adicione a primeira abaixo.");
  }

  cidadeEmEdicao.vagas.forEach((vaga) => {
    const item = document.createElement("li");
    item.className = "item-vaga";

    const caixa = document.createElement("input");
    caixa.type = "checkbox";
    caixa.checked = vaga.ativa;
    caixa.title = "Vaga ativa (aparece no site)";
    caixa.addEventListener("change", () => alterarVaga(vaga.id, caixa.checked));

    const titulo = document.createElement("span");
    const temDetalhes = [vaga.descricao, vaga.requisitos, vaga.beneficios, vaga.informacoes]
      .some((texto) => texto && texto.trim());
    titulo.textContent = vaga.titulo + (temDetalhes ? "" : " (sem detalhes)");

    const botaoApagar = document.createElement("button");
    botaoApagar.type = "button";
    botaoApagar.className = "botao-mini perigo";
    botaoApagar.textContent = "Apagar";
    botaoApagar.addEventListener("click", () => apagarVaga(vaga));

    const botaoDetalhes = document.createElement("button");
    botaoDetalhes.type = "button";
    botaoDetalhes.className = "botao-mini";
    botaoDetalhes.textContent = "Detalhes";
    botaoDetalhes.addEventListener("click", () => abrirFormularioVaga(vaga));

    const linkPagina = document.createElement("a");
    linkPagina.className = "link-mini";
    linkPagina.href = "vaga.html?id=" + vaga.id;
    linkPagina.target = "_blank";
    linkPagina.rel = "noopener";
    linkPagina.textContent = "Ver página";

    item.append(caixa, titulo, linkPagina, botaoDetalhes, botaoApagar);
    listaAdminVagas.append(item);
  });
}

async function atualizarVagasNaTela() {
  const idAtual = cidadeEmEdicao.id;
  await carregarCidades();
  cidadeEmEdicao = cidadesCarregadas.find((c) => c.id === idAtual) || cidadeEmEdicao;
  desenharVagas();
}

botaoAdicionarVaga.addEventListener("click", async () => {
  const titulo = campoNovaVaga.value.trim();
  if (!titulo || !cidadeEmEdicao) return;

  const { error } = await supabaseClient
    .from("vagas")
    .insert({ cidade_id: cidadeEmEdicao.id, titulo: titulo });

  if (error) {
    mostrarMensagem(mensagemVagas, "Não foi possível adicionar a vaga.", true);
    return;
  }

  campoNovaVaga.value = "";
  await atualizarVagasNaTela();
});

campoNovaVaga.addEventListener("keydown", (evento) => {
  if (evento.key === "Enter") {
    evento.preventDefault();
    botaoAdicionarVaga.click();
  }
});

async function alterarVaga(id, ativa) {
  const { data, error } = await supabaseClient
    .from("vagas")
    .update({ ativa: ativa })
    .eq("id", id)
    .select();

  if (error || !data || data.length === 0) {
    mostrarMensagem(mensagemVagas, "Não foi possível alterar a vaga.", true);
  }

  await atualizarVagasNaTela();
}

async function apagarVaga(vaga) {
  if (!confirm("Apagar a vaga " + vaga.titulo + "?")) return;

  const { data, error } = await supabaseClient
    .from("vagas")
    .delete()
    .eq("id", vaga.id)
    .select();

  if (error || !data || data.length === 0) {
    mostrarMensagem(mensagemVagas, "Não foi possível apagar a vaga.", true);
    return;
  }

  if (vagaEmEdicao && vagaEmEdicao.id === vaga.id) {
    fecharFormularioVaga();
  }

  await atualizarVagasNaTela();
}

// --- Detalhes da vaga ---
const formVaga = document.querySelector("#form-vaga");
const tituloFormVaga = document.querySelector("#titulo-form-vaga");
const campoVagaTitulo = document.querySelector("#vaga-titulo-edit");
const campoVagaDescricao = document.querySelector("#vaga-descricao");
const campoVagaRequisitos = document.querySelector("#vaga-requisitos");
const campoVagaBeneficios = document.querySelector("#vaga-beneficios");
const campoVagaInformacoes = document.querySelector("#vaga-informacoes");
const campoVagaAtiva = document.querySelector("#vaga-ativa");
const botaoSalvarVaga = document.querySelector("#botao-salvar-vaga");
const botaoFecharVaga = document.querySelector("#botao-fechar-vaga");
const mensagemFormVaga = document.querySelector("#mensagem-form-vaga");

let vagaEmEdicao = null;

function abrirFormularioVaga(vaga) {
  vagaEmEdicao = vaga;
  tituloFormVaga.textContent = "Detalhes da vaga: " + vaga.titulo;
  campoVagaTitulo.value = vaga.titulo || "";
  campoVagaDescricao.value = vaga.descricao || "";
  campoVagaRequisitos.value = vaga.requisitos || "";
  campoVagaBeneficios.value = vaga.beneficios || "";
  campoVagaInformacoes.value = vaga.informacoes || "";
  campoVagaAtiva.checked = vaga.ativa;
  mostrarMensagem(mensagemFormVaga, "");
  formVaga.hidden = false;
  formVaga.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function fecharFormularioVaga() {
  vagaEmEdicao = null;
  formVaga.hidden = true;
}

botaoFecharVaga.addEventListener("click", fecharFormularioVaga);

formVaga.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  if (!vagaEmEdicao) return;

  botaoSalvarVaga.disabled = true;
  mostrarMensagem(mensagemFormVaga, "Salvando...");

  const { data, error } = await supabaseClient
    .from("vagas")
    .update({
      titulo: campoVagaTitulo.value.trim(),
      descricao: campoVagaDescricao.value.trim(),
      requisitos: campoVagaRequisitos.value.trim(),
      beneficios: campoVagaBeneficios.value.trim(),
      informacoes: campoVagaInformacoes.value.trim(),
      ativa: campoVagaAtiva.checked
    })
    .eq("id", vagaEmEdicao.id)
    .select();

  botaoSalvarVaga.disabled = false;

  if (error || !data || data.length === 0) {
    console.error("Erro ao salvar a vaga:", error);
    mostrarMensagem(mensagemFormVaga, "Não foi possível salvar. Confira os dados e se você é administrador.", true);
    return;
  }

  const idAtual = vagaEmEdicao.id;
  await atualizarVagasNaTela();
  vagaEmEdicao = cidadeEmEdicao.vagas.find((v) => v.id === idAtual) || null;
  if (vagaEmEdicao) {
    tituloFormVaga.textContent = "Detalhes da vaga: " + vagaEmEdicao.titulo;
  }
  mostrarMensagem(mensagemFormVaga, "Detalhes salvos! A página da vaga já mostra a versão nova.");
});

// ---- Ouvidoria ----
const listaOuvidoria = document.querySelector("#lista-ouvidoria");
const contagemOuvidoria = document.querySelector("#contagem-ouvidoria");
const filtroOuvidoria = document.querySelector("#filtro-ouvidoria");
const botaoAtualizarOuvidoria = document.querySelector("#botao-atualizar-ouvidoria");

const NOMES_TIPO = {
  reclamacao: "Reclamação",
  sugestao: "Sugestão",
  elogio: "Elogio",
  duvida: "Dúvida"
};

const NOMES_STATUS = {
  novo: "Novo",
  em_andamento: "Em andamento",
  resolvido: "Resolvido"
};

async function carregarOuvidoria() {
  mostrarMensagem(contagemOuvidoria, "Carregando...");

  let consulta = supabaseClient
    .from("ouvidoria")
    .select("*")
    .order("criado_em", { ascending: false })
    .limit(200);

  if (filtroOuvidoria.value) {
    consulta = consulta.eq("status", filtroOuvidoria.value);
  }

  const { data, error } = await consulta;

  if (error) {
    mostrarMensagem(contagemOuvidoria, "Não foi possível carregar as mensagens.", true);
    return;
  }

  listaOuvidoria.replaceChildren();

  data.forEach((mensagem) => {
    const item = document.createElement("li");
    item.className = "item-ouvidoria" + (mensagem.status === "novo" ? " novo" : "");

    const topo = document.createElement("div");
    topo.className = "topo-ouvidoria";

    const titulo = document.createElement("div");
    const tipo = document.createElement("strong");
    tipo.textContent = NOMES_TIPO[mensagem.tipo] || mensagem.tipo;
    const quando = document.createElement("small");
    quando.textContent = formatarData(mensagem.criado_em);
    titulo.append(tipo, quando);

    const seletor = document.createElement("select");
    Object.entries(NOMES_STATUS).forEach(([valor, rotulo]) => {
      seletor.append(new Option(rotulo, valor, false, valor === mensagem.status));
    });
    seletor.addEventListener("change", () => alterarStatusOuvidoria(mensagem.id, seletor.value));

    topo.append(titulo, seletor);

    const partes = [];
    if (mensagem.nome) partes.push(mensagem.nome);
    if (mensagem.contato) partes.push(mensagem.contato);
    const autor = document.createElement("p");
    autor.className = "autor-ouvidoria";
    autor.textContent = partes.length > 0 ? "De: " + partes.join(" · ") : "Anônimo";

    const texto = document.createElement("p");
    texto.className = "texto-ouvidoria";
    texto.textContent = mensagem.mensagem;

    const botaoApagar = document.createElement("button");
    botaoApagar.type = "button";
    botaoApagar.className = "botao-mini perigo";
    botaoApagar.textContent = "Apagar";
    botaoApagar.addEventListener("click", () => apagarMensagemOuvidoria(mensagem));

    item.append(topo, autor, texto, botaoApagar);
    listaOuvidoria.append(item);
  });

  const novas = data.filter((m) => m.status === "novo").length;
  mostrarMensagem(contagemOuvidoria, data.length + " mensagem(ns), " + novas + " nova(s).");
}

async function alterarStatusOuvidoria(id, status) {
  const { data, error } = await supabaseClient
    .from("ouvidoria")
    .update({ status: status })
    .eq("id", id)
    .select();

  if (error || !data || data.length === 0) {
    mostrarMensagem(contagemOuvidoria, "Não foi possível alterar o status.", true);
    return;
  }

  carregarOuvidoria();
}

async function apagarMensagemOuvidoria(mensagem) {
  if (!confirm("Apagar esta mensagem? Esta ação não pode ser desfeita.")) return;

  const { data, error } = await supabaseClient
    .from("ouvidoria")
    .delete()
    .eq("id", mensagem.id)
    .select();

  if (error || !data || data.length === 0) {
    mostrarMensagem(contagemOuvidoria, "Não foi possível apagar a mensagem.", true);
    return;
  }

  carregarOuvidoria();
}

botaoAtualizarOuvidoria.addEventListener("click", carregarOuvidoria);
filtroOuvidoria.addEventListener("change", carregarOuvidoria);

// ---- Início ----
verificarAcesso();
