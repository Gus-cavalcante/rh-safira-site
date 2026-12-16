# Estudo de caso — RH Safira

## Visão geral

O RH Safira é uma plataforma institucional voltada à comunicação com candidatos e à divulgação de oportunidades de recrutamento. O site apresenta informações sobre a organização, permite consultar oportunidades por cidade, encaminha interessados ao canal de contato e reúne recursos administrativos para atualização de conteúdo.

**Demonstração:** https://rhsafira-manaus.netlify.app/  
**Código-fonte:** https://github.com/Gus-cavalcante/rh-safira-site

> Este estudo de caso descreve a arquitetura e as funcionalidades observáveis no código público. A divulgação de marca, imagens, telas administrativas ou detalhes operacionais deve respeitar a autorização dos responsáveis pelo RH Safira. Não inclua dados reais de candidatos, credenciais, tokens ou capturas contendo informações pessoais.

## Contexto e objetivo

O projeto surgiu para centralizar a apresentação institucional e facilitar o acesso dos candidatos às oportunidades divulgadas pelo RH Safira. A interface reúne conteúdo institucional, cidades e vagas, cadastro de interesse, atendimento online e ouvidoria.

## Solução implementada

A aplicação foi organizada como um site multipágina, com páginas públicas e uma área administrativa.

### Experiência pública
- Página inicial com apresentação institucional, navegação e contatos.
- Listagem dinâmica de cidades e vagas.
- Página individual de detalhes da oportunidade.
- Formulário de cadastro de interesse com validação no navegador.
- Encaminhamento para conversa no WhatsApp.
- Área de atendimento online com link externo do Microsoft Teams quando habilitado.
- Formulário de ouvidoria.
- Página de Política de Privacidade.

### Administração
- Login de administradores com Supabase Auth.
- Atualização das informações de atendimento.
- Cadastro, edição e organização de cidades.
- Cadastro e manutenção de oportunidades.
- Consulta e gestão das mensagens da ouvidoria.
- Consulta e exportação CSV dos registros de candidatos.
- Envio e remoção de imagens usando Supabase Storage.

## Arquitetura e tecnologias

| Camada | Tecnologia | Responsabilidade |
|---|---|---|
| Interface | HTML5 | Estrutura das páginas |
| Estilos | CSS3 | Identidade visual e responsividade |
| Lógica de interface | JavaScript | Eventos, validações, renderização e integração |
| Dados e autenticação | Supabase | Consultas, persistência e autenticação administrativa |
| Arquivos | Supabase Storage | Imagens associadas às cidades |
| Hospedagem | Netlify | Publicação do site estático |
| Canais externos | WhatsApp e Microsoft Teams | Contato e atendimento online |

A integração com o Supabase é feita pela biblioteca JavaScript v2 carregada por CDN. O código do navegador usa uma chave publicável; chaves secretas e a chave `service_role` não devem ser expostas no front-end.

## Fluxos técnicos demonstrados

1. A página inicial consulta cidades e vagas ativas e renderiza os cartões dinamicamente.
2. A página de vaga recebe um identificador pela URL, consulta os dados correspondentes e apresenta descrição, requisitos e benefícios disponíveis.
3. O formulário de cadastro valida os campos no navegador e encaminha o interessado ao WhatsApp.
4. A área administrativa autentica o usuário, consulta a lista de administradores e habilita os recursos de gestão.
5. O painel permite operações de manutenção de cidades, vagas, atendimento, ouvidoria e registros de candidatos.

## Participação técnica

Minha participação no projeto está relacionada ao desenvolvimento e à manutenção da presença digital do RH Safira. O repositório demonstra trabalho prático com estruturação de páginas, estilização responsiva, JavaScript no navegador, integração com serviços gerenciados, publicação e documentação.

Ao apresentar este projeto em processos seletivos, descrevo apenas as atividades que efetivamente executei e consigo explicar tecnicamente em uma entrevista.

## Desafios e aprendizados

- Organizar diferentes jornadas em uma aplicação web multipágina.
- Conectar interfaces JavaScript a dados mantidos em um serviço externo.
- Implementar uma área administrativa com autenticação.
- Atualizar oportunidades sem precisar editar manualmente o conteúdo das páginas.
- Publicar e manter o site em hospedagem estática.
- Tratar dados pessoais com atenção à privacidade e ao controle de acesso.

## Melhorias técnicas identificadas

Estas melhorias devem ser tratadas antes de apresentar o projeto como referência de produção para dados pessoais:

- Revisar e testar as políticas RLS de todas as tabelas do Supabase, incluindo operações de leitura, inserção, atualização e exclusão.
- Validar no servidor as permissões administrativas; ocultar telas no navegador não é controle de acesso suficiente.
- Conferir as permissões dos buckets de armazenamento.
- Corrigir o fluxo de cadastro para só apresentar confirmação de sucesso quando a gravação no banco realmente tiver sido concluída.
- Evitar guardar ou exibir informações pessoais desnecessárias.
- Adicionar testes automatizados para validação de formulários, autorização e operações críticas.
- Documentar o esquema do banco, as relações entre tabelas e as regras de acesso.

## Como executar localmente

1. Clone o repositório:

   ```bash
   git clone https://github.com/Gus-cavalcante/rh-safira-site.git
   cd rh-safira-site
   ```

2. Abra a pasta no VS Code.
3. Sirva os arquivos por HTTP local (por exemplo, com Live Server).
4. Para testar integrações, configure um projeto Supabase próprio com estruturas e políticas de acesso adequadas. Não use dados reais de candidatos em ambiente de desenvolvimento.

## Resultado

O projeto demonstra a construção de uma aplicação web institucional que combina interface pública, integração com banco de dados, autenticação administrativa, armazenamento de arquivos e publicação. Ele é um ponto de partida para aprofundar conhecimentos de arquitetura, testes, segurança e desenvolvimento full stack.
