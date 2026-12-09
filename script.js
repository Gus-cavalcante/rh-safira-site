            var supabaseClient = window.supabase.createClient(
        "https://ectooxhrrlkidbahwfuo.supabase.co",
        "sb_publishable_UjRxhumgOpwIYZSY1kY_lA_FvYrouiP"
      );

      async function enviarCadastro() {
        var nome = document.getElementById("name").value;
        var telefone = document.getElementById("telefone").value;
        var email = document.getElementById("email").value;
        var vaga = document.getElementById("vaga").value;

        if (!nome || !telefone || !email || !vaga) {
          alert("Por favor, preencha todos os campos antes de enviar.");
          return;
        }

                if (!document.getElementById("aceite").checked) {
          alert("Marque a caixa de concordância para continuar.");
          return;
        }

        try {
          var resultado = await supabaseClient
            .from("candidatos")
            .insert({ nome: nome, telefone: telefone, email: email, vaga: vaga, aceitou: true });
          if (resultado.error) {
            console.error("Erro ao salvar:", resultado.error);
          }
        } catch (erro) {
          console.error("Erro de conexão:", erro);
        }

        var mensagem = "Olá, meu nome é " + nome + ".\n" +
          "Telefone: " + telefone + "\n" +
          "Email: " + email + "\n" +
          "Tenho interesse na vaga de: " + vaga;

        var numeroWhatsapp = "559293727697";
        window.location.href = "https://wa.me/" + numeroWhatsapp + "?text=" + encodeURIComponent(mensagem);
      }