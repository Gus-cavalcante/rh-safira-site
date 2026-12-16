# RH Safira — Plataforma institucional de recrutamento

<img width="1024" height="1024" alt="image" src="https://github.com/user-attachments/assets/f91fbda2-ce24-4f86-84aa-ded031f352bc" />


Site institucional desenvolvido para apresentar o RH Safira, divulgar oportunidades e facilitar o contato de candidatos com a equipe de recrutamento.

**Site publicado:** https://rhsafira-manaus.netlify.app/  
**Repositório:** https://github.com/Gus-cavalcante/rh-safira-site  
**Estudo de caso:** [docs/ESTUDO-DE-CASO.md](docs/ESTUDO-DE-CASO.md)

## Sobre o projeto

A plataforma atende à comunicação institucional do RH Safira e reúne páginas públicas para apresentação da organização, consulta de oportunidades, cadastro de interesse, atendimento online e ouvidoria.

O projeto também possui uma área administrativa para apoiar a atualização das informações exibidas no site.

## Funcionalidades

### Área pública
- Página institucional com apresentação, informações de contato e navegação responsiva.
- Listagem dinâmica de cidades e oportunidades.
- Página individual com detalhes de cada vaga.
- Formulário de interesse com validação de campos e validação de CPF no navegador.
- Encaminhamento do candidato para contato pelo WhatsApp.
- Consulta às informações de atendimento online e link para Microsoft Teams quando disponível.
- Formulário de ouvidoria.
- Página de Política de Privacidade.

### Área administrativa
- Autenticação de administradores com Supabase Auth.
- Gerenciamento de cidades e oportunidades.
- Atualização das informações de atendimento online.
- Consulta e organização das mensagens da ouvidoria.
- Consulta e exportação de registros de candidatos em CSV.
- Upload e gerenciamento de imagens das cidades no Supabase Storage.

## Tecnologias utilizadas

| Tecnologia | Aplicação no projeto |
|---|---|
| HTML5 | Estrutura das páginas |
| CSS3 | Estilização e responsividade |
| JavaScript | Interações, validações e integração com serviços |
| Supabase | Autenticação, banco de dados e armazenamento de imagens |
| Netlify | Hospedagem do site |

O projeto utiliza a biblioteca JavaScript do Supabase v2 carregada por CDN.

## Estrutura do repositório

```text
.
├── css/
│   ├── style.css
│   ├── admin.css
│   └── arquivos de estilo das páginas
├── img/
├── js/
│   ├── script.js
│   ├── admin.js
│   └── vaga.js
├── admin.html
├── index.html
├── privacidade.html
├── vaga.html
└── README.md
```

## Executar localmente

1. Faça o clone do repositório:

   ```bash
   git clone https://github.com/Gus-cavalcante/rh-safira-site.git
   cd rh-safira-site
   ```

2. Abra a pasta no Visual Studio Code.
3. Inicie um servidor HTTP local, por exemplo, com a extensão Live Server.
4. Acesse a página inicial pelo endereço local fornecido pelo servidor.

## Integração com Supabase

A aplicação utiliza tabelas para candidatos, cidades, vagas, atendimento, ouvidoria e administradores, além do Storage para imagens das cidades.

Para executar uma instância própria, é necessário preparar o projeto Supabase, criar as estruturas de dados esperadas pelo código e configurar autenticação, armazenamento e políticas de acesso compatíveis com cada operação.

## Segurança e privacidade

Este projeto lida com informações pessoais em um contexto de recrutamento. Antes de utilizar uma instância em produção ou com dados reais:

- Revise e teste as políticas de Row Level Security (RLS) de todas as tabelas.
- Restrinja consultas, alterações e exclusões de dados pessoais a usuários autorizados.
- Revise as permissões dos buckets do Supabase Storage.
- Nunca coloque chaves secretas ou a chave `service_role` em arquivos enviados ao navegador.
- Utilize dados fictícios em ambientes de teste e não publique registros de candidatos, credenciais ou capturas com dados pessoais.
- Revise a Política de Privacidade e os procedimentos de tratamento de dados com os responsáveis pela operação.

A presença de uma tela de login no front-end não substitui as regras de autorização no banco de dados. Esta documentação descreve a arquitetura visível no código e não representa uma auditoria de segurança.

## Próximas melhorias técnicas

- Centralizar a configuração do cliente Supabase para evitar duplicação entre páginas.
- Implementar testes para validações e fluxos principais.
- Adicionar lint e formatação automática ao JavaScript.
- Documentar o esquema do banco de dados e as políticas RLS.
- Criar uma rotina de integração contínua para validar os arquivos antes da publicação.
- Melhorar acessibilidade e monitoramento de erros.

---

Projeto de desenvolvimento web com foco em uma aplicação institucional e de apoio a processos de recrutamento.
