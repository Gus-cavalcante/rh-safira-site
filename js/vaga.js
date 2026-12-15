// ---- Configurações (as mesmas do script.js do site) ----
const SUPABASE_URL = "https://ectooxhrrlkidbahwfuo.supabase.co";
const SUPABASE_CHAVE = "sb_publishable_UjRxhumgOpwIYZSY1kY_lA_FvYrouiP";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_CHAVE,
  { auth: { persistSession: false } }
);

const telaCarregando = document.querySelector("#vaga-carregando");
const telaNaoEncontrada = document.querySelector("#vaga-nao-encontrada");
const telaConteudo = document.querySelector("#vaga-conteudo");

function mostrarNaoEncontrada() {
  telaCarregando.hidden = true;
  telaConteudo.hidden = true;
  telaNaoEncontrada.hidden = false;
}

// Mostra um bloco de texto só se a vaga tiver esse conteúdo
function preencherBloco(idBloco, idTexto, texto) {
  const bloco = document.querySelector(idBloco);
  const alvo = document.querySelector(idTexto);
  const conteudo = (texto || "").trim();

  if (conteudo) {
    alvo.textContent = conteudo;
    bloco.hidden = false;
    return true;
  }

  bloco.hidden = true;
  return false;
}

async function carregarVaga() {
  // O endereço é vaga.html?id=NUMERO
  const id = Number(new URLSearchParams(window.location.search).get("id"));

  if (!Number.isInteger(id) || id <= 0) {
    mostrarNaoEncontrada();
    return;
  }

  try {
    const { data, error } = await supabaseClient
      .from("vagas")
      .select("id, titulo, descricao, requisitos, beneficios, informacoes, cidades(nome, uf, foto_url)")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw error;
    }

    // Vaga inexistente, desativada ou de uma cidade desativada
    if (!data || !data.cidades) {
      mostrarNaoEncontrada();
      return;
    }

    document.title = data.titulo + " — RH Safira";
    document.querySelector("#vaga-titulo").textContent = data.titulo;
    document.querySelector("#vaga-local").textContent = data.cidades.nome + " (" + data.cidades.uf + ")";

    if (data.cidades.foto_url) {
      const foto = document.querySelector("#vaga-foto");
      foto.src = data.cidades.foto_url;
      foto.alt = "Foto de " + data.cidades.nome;
      foto.hidden = false;
    }

    const temDescricao = preencherBloco("#bloco-descricao", "#texto-descricao", data.descricao);
    const temRequisitos = preencherBloco("#bloco-requisitos", "#texto-requisitos", data.requisitos);
    const temBeneficios = preencherBloco("#bloco-beneficios", "#texto-beneficios", data.beneficios);
    const temInformacoes = preencherBloco("#bloco-informacoes", "#texto-informacoes", data.informacoes);

    document.querySelector("#vaga-vazia").hidden =
      temDescricao || temRequisitos || temBeneficios || temInformacoes;

    // O botão leva ao cadastro já com a cidade e a vaga escolhidas
    document.querySelector("#vaga-candidatar").href = "index.html?vaga=" + data.id + "#cadastro";

    telaCarregando.hidden = true;
    telaConteudo.hidden = false;
  } catch (erro) {
    console.error("Erro ao carregar a vaga:", erro);
    telaCarregando.textContent = "Não foi possível carregar a vaga agora. Tente de novo em instantes ou fale com a gente pelo WhatsApp.";
  }
}

carregarVaga();
