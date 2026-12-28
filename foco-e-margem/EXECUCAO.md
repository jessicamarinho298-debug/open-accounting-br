# Foco & Margem com histórico por conta

Esta é a aplicação completa da versão 0.3.0-rc.1. O formulário, os estilos, as rotinas de cálculo, o PDF, o texto para WhatsApp, as rotas de servidor e as duas suítes de testes vieram da mesma versão da [calculadora online](https://foco-e-margem-teste.funnypear64.chatgpt.site/).

A [edição estática](../index.html) fica na raiz do repositório e mantém os rascunhos no navegador. Para trabalhar com contas, use esta pasta. O servidor monta a página a partir de `app/orcamento.html` e atende `/api/orcamentos`. Abrir o HTML diretamente não inicia o servidor.

## Preparar o ambiente

Use Node.js 24 com npm 11. Os comandos abaixo partem da raiz do repositório. O arquivo `package-lock.json` fixa as versões de execução e desenvolvimento.

~~~sh
cd foco-e-margem
npm ci
node --test testes.cjs testes-conta.mjs
npm run build
~~~

Na exportação em ZIP, a instalação com internet pode ser substituída pela instalação local descrita no guia que acompanha o pacote. A compilação gera o servidor e a configuração do banco em `dist/server/`. Não é preciso configurar a conta de produção.

## Criar o banco local uma única vez

Na mesma pasta, execute o comando abaixo depois de compilar e somente ao iniciar uma base local vazia. Ele cria a tabela e os índices da migração inicial. Nas próximas execuções com o mesmo banco, siga direto para a inicialização do servidor.

~~~sh
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_nosy_tyger_tiger.sql
~~~

## Iniciar e conferir

~~~sh
npm run dev -- --host 127.0.0.1
~~~

Abra [a aplicação local](http://127.0.0.1:5173/). A prévia de desenvolvimento em endereço local usa uma identidade fictícia para o botão **Entrar com ChatGPT**. Os registros ficam em `.wrangler/state`. Use somente dados de teste. Para encerrar o servidor, pressione Ctrl+C.

1. Confira o exemplo de R$ 800. Em **Pagamentos à equipe**, adicione um cachê de R$ 150. Mantendo taxas de 5% e margem de 20%, o serviço deve passar a R$ 1.000.
2. Selecione **À parte**, indique uma hora de diagramação e informe R$ 90 em **Gráfica A**. O adicional deve ser R$ 200 e o total com álbum, R$ 1.200.
3. Abra **Ver proposta** e **Personalizar proposta**. Confira a cobertura de duas horas, preencha o prazo e o pagamento e toque em **Revisar proposta**. Confira o PDF e a aba **WhatsApp**. O cliente deve ver os preços finais sem os lançamentos internos.

Para verificar o histórico, salve uma cópia no navegador, recarregue a página e procure-a em **Meus orçamentos**. Entre com a identidade de desenvolvimento, copie o rascunho para a conta e confira se as duas cópias continuam disponíveis. O recurso **Reutilizar valores** inicia um orçamento com os valores anteriores, sem os dados comerciais do cliente.

## Onde encontrar o código

| Componente | Arquivos |
| --- | --- |
| Interface e identidade visual | `app/orcamento.html`, `public/estilo.css`, `public/app.js` |
| Cálculos, equipe e álbum | `public/calculo.js` |
| Propostas, PDF e mensagem para WhatsApp | `public/proposta.js` e `public/app.js` |
| Orçamentos locais e por conta | `public/conta.js`, `app/api/orcamentos/route.ts`, `lib/orcamentos.mts` |
| Entrada e saída da conta | `app/chatgpt-auth.ts` e `app/route.ts` |
| Definições de banco e migrações | `db/`, `drizzle/`, `drizzle.config.ts` |
| Servidor, compilação e ferramentas | `worker/`, `scripts/`, `vite.config.ts`, `vendor/` |
| Testes originais | `testes.cjs` e `testes-conta.mjs` |

As suítes usam o mesmo diretório de trabalho dos comandos acima. A primeira verifica os cálculos e as propostas. A segunda usa identidades fictícias e SQLite em memória para testar gravação, isolamento entre contas, paginação e exclusão. Para executar apenas os testes da edição estática, rode `node --test testes.cjs` na raiz do repositório.

## Origem e limites de implantação

A referência é a versão 3 do site, commit de origem `2dc57b33accef555d5f00cdd88e5c3245c8eadea`. Os arquivos de código, os testes, o lockfile, os avisos de licença e o [README original](README.md) foram preservados. As referências à prévia privada e à licença pendente nesse README são históricas. O estado do repositório está no [guia da raiz](../README.md) e na [licença](../LICENSE). O número em `package.json` pertence ao projeto-base usado pelo site.

A configuração `.openai/hosting.json` mantém o vínculo `DB` sem o identificador da instalação original. Esta cópia não contém sessões, segredos, orçamentos ou a base de produção. O código para autenticação real depende da plataforma de hospedagem e de um banco D1 configurado para essa instalação. O servidor deve receber a identidade somente de uma camada confiável que valide a sessão e retire cabeçalhos de identidade enviados pelo visitante. Não exponha a prévia local à internet.

O GitHub Pages serve a edição estática. Ele não executa as rotas de servidor nem fornece autenticação ou D1. Os comandos acima não publicam o site nem modificam a instalação online.
