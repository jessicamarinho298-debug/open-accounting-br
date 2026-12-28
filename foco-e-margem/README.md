# Open Accounting BR

**Foco & Margem** ajuda profissionais de fotografia e vídeo a calcular um orçamento em reais. A ferramenta separa o pagamento pelas horas trabalhadas do resultado que sobra depois de cobrir os custos e as taxas. Estudantes de contabilidade podem conferir cada etapa com uma conta manual.

**English** · Foco & Margem is a Brazilian Portuguese pricing calculator for photographers and videographers. It separates labour from earnings, estimates the break-even and target prices in BRL, and prepares a client quote. All calculations run in your browser.

## Como usar

Esta edição privada tem um banco de dados e requer o acesso autorizado à prévia. Use o endereço da prévia com a sua conta do ChatGPT. A demonstração pública estática do GitHub Pages continua independente.

1. Confira o exemplo de ensaio ou use **Novo orçamento**. No celular, o botão se chama **Novo**. Edite o nome e a entrega pelo lápis.
2. Informe as horas de preparação, captação e edição. Use `1,5` para uma hora e meia. Registre o valor por hora sem as despesas que serão incluídas à parte.
3. Some as despesas diretas, como transporte e alimentação. Registre cada cachê em **Pagamentos à equipe**. Se já o incluiu em gastos diretos, retire-o de lá antes de detalhar. Para equipamentos, inclua aluguel ou parcela de uso. Rateie os custos fixos uma vez. Por exemplo, R$ 400 por mês em dez serviços equivalentes representam R$ 40 por serviço.
4. Informe taxas proporcionais ao preço de venda e margem desejada. Use `0` para itens que não se aplicam. Toque em **Composição do preço** para conferir a conta.
5. Se houver álbum, escolha **Incluído** ou **À parte** e preencha os custos de produção e impressão. Sem álbum, o preço de referência permanece o mesmo.

### Salvar e consultar

1. Toque em **Salvar**. Escolha **Salvar na conta** após conferir a conta exibida ou **Salvar só neste navegador** para continuar usando rascunhos locais. Aguarde a confirmação antes de fechar a página.
2. Na pasta **Salvos** do celular ou em **Meus orçamentos** no computador, selecione **Na conta** ou **Neste navegador**. Busque pelo serviço ou pelo cliente. A busca filtra as cópias carregadas. Use **Carregar mais** para mostrar registros anteriores.
3. Use **Abrir** para recuperar o orçamento completo ou **Reutilizar valores** para iniciar outro com os mesmos números, sem dados comerciais nem identificação da equipe. Salvar cria uma cópia e mantém a anterior. Para levar um rascunho local à conta, use **Copiar para a conta** e confirme o destino.

O cálculo considera os valores informados ao salvar. Confira os prazos e condições ao reutilizar uma proposta. O PDF é gerado de novo com a data de emissão atual.

### Proposta no celular

1. Toque em **Ver proposta** e em **Personalizar proposta**. Para experimentar com dados fictícios, use **Testar proposta completa** no fim da tela ou abra a página com `#proposta-exemplo`.
2. Confira a cobertura e informe a forma e as condições de pagamento, o prazo e o modo de entrega. Diga quando a contagem do prazo começa. Se quiser, inclua cliente, estúdio, contato, validade e detalhes do álbum.
3. Toque em **Revisar proposta**. Use **Baixar PDF** ou **Compartilhar PDF**, se disponível. Na aba **WhatsApp**, use **Copiar texto** para enviar uma mensagem por conta própria.

A cobertura usa as horas de captação, arredondadas ao minuto, sem incluir preparação, edição ou diagramação. O texto digitado no campo substitui essa duração. As outras informações opcionais em branco são omitidas. O preço vem do orçamento. O fotógrafo define as condições comerciais. Confira valores de parcelas escritos à mão sempre que mudar o preço ou acrescentar um álbum.

O PDF é gerado no navegador em uma página A4 com texto selecionável. Se o texto for longo demais ou usar caracteres que as fontes do PDF não suportam, como emojis, a interface pede um ajuste. A mensagem continua disponível. A exportação não envia o arquivo a nenhum destinatário.

### Exemplo para conferir à mão

| Parcela fictícia | Conta | Valor |
| --- | --- | ---: |
| Trabalho | (1 h + 2 h + 3 h) × R$ 60 | R$ 360,00 |
| Gastos diretos, equipamentos e fixos | R$ 120 + R$ 80 + R$ 40 | R$ 240,00 |
| Custo do serviço | R$ 360 + R$ 240 | R$ 600,00 |
| Preço de equilíbrio | R$ 600 ÷ (1 − 0,05) | R$ 631,58 |
| Preço sugerido | R$ 600 ÷ (1 − 0,05 − 0,20) | R$ 800,00 |
| Taxas sobre a venda | 5% × R$ 800 | R$ 40,00 |
| Resultado | R$ 800 − R$ 600 − R$ 40 | R$ 160,00 |

Para verificar os 20% de margem, divida R$ 160 por R$ 800. Se a edição passar de três para quatro horas, o trabalho sobe para R$ 420 e o preço sugerido para R$ 880.

### Equipe e álbum

Com o exemplo de R$ 800,00, uma assistência de R$ 150,00 aumenta o custo para R$ 750,00 e o preço do serviço para R$ 1.000,00. Uma hora de diagramação a R$ 60,00 mais R$ 90,00 de impressão acrescentam R$ 150,00 ao custo. Com as mesmas taxas e margem, o pacote passa a R$ 1.200,00.

- **Produção do álbum** soma as horas próprias de diagramação e o custo terceirizado. Registre apenas itens ainda não contabilizados em edição ou equipe.
- **Impressão do álbum** permite comparar duas cotações. Apenas a gráfica marcada entra no cálculo. Se o fornecedor cobrar um pacote de produção e impressão, informe o custo uma vez.
- Em **Incluído**, o cliente vê o preço do pacote. Em **À parte**, ele vê o serviço de R$ 1.000,00, o adicional de R$ 200,00 e o total com álbum de R$ 1.200,00. O adicional corresponde à diferença entre os dois preços já arredondados. Em **Sem álbum**, os dados de álbum ficam fora da conta e da proposta.

### Fórmulas e limites

Para um custo total **C**, uma taxa sobre a venda **t** e uma margem desejada **m**, use as duas porcentagens na forma decimal.

- O preço de equilíbrio é `C / (1 − t)`.
- O preço sugerido é `C / (1 − t − m)`.
- O resultado é o preço sugerido menos as taxas em reais e o custo total.

Os cálculos usam centavos, centésimos de hora e centésimos de ponto percentual. Trabalho e taxas são arredondados ao centavo mais próximo, com meio centavo para cima. Os dois preços são arredondados para cima no centavo. O resultado absorve a diferença de arredondamento. A margem efetiva pode variar ligeiramente.

Aceita até duas casas decimais. Use `1234,56` ou `1.234,56` para dinheiro. Valores negativos, campos numéricos vazios e a soma de taxas e margem a partir de 100% bloqueiam a proposta. Os limites por campo são 9.999,99 horas e R$ 999.999,99. O preço máximo é R$ 999.999.999,99.

O aviso de valores iguais ajuda a verificar lançamentos repetidos. Valores iguais podem representar despesas distintas. O cálculo mantém os dois até que você os altere. O rateio é informado por serviço. O modelo não calcula tributos, contratos, descontos progressivos ou regimes fiscais. Os valores do exemplo são fictícios.

## Privacidade

O cálculo e a geração de PDF acontecem no navegador. A hospedagem faz a autenticação. A aplicação não pede nem guarda a senha do usuário.

- **Neste navegador** usa o armazenamento local do endereço atual. As cópias podem ser vistas por quem usa o mesmo perfil do navegador. Limpar os dados do site, usar uma janela privada ou trocar de navegador pode deixá-las indisponíveis. Cada endereço mantém seus próprios rascunhos.
- **Na conta** envia o orçamento ao servidor após confirmação. O banco guarda o identificador da conta neste site, a data de gravação, o identificador do pedido e os campos preenchidos. Registre apenas informações necessárias. Quem administra o banco pode acessar os registros. A exclusão de uma cópia da conta vale em todos os aparelhos e não apaga seus rascunhos locais.
- A versão privada e o GitHub Pages têm endereços diferentes. Não há envio automático de um para o outro.

- Os dados comerciais informados também ficam nos rascunhos salvos. Tanto o PDF quanto o texto incluem o serviço, as condições preenchidas, a cobertura e os preços de venda. A ferramenta omite os lançamentos internos da equipe, fornecedores, gastos, horas de preparação, edição, diagramação, taxas e margem. Revise seus campos de texto antes de compartilhar.
- A disponibilidade do armazenamento, da área de transferência e do compartilhamento depende do navegador e do contexto de acesso.

## Para desenvolver

Esta versão precisa do servidor em `app/`, dos arquivos em `public/` e das migrações em `drizzle/`. O ambiente de hospedagem fornece a autenticação e o banco D1 com o vínculo `DB`. Use somente uma plataforma que valide a identidade, remova cabeçalhos de identidade do cliente e forneça a sessão ao servidor. Ao portar, substitua essa integração por autenticação validada no servidor. Não use cabeçalhos do visitante como login.

Em ambiente de desenvolvimento com Node.js 24, rode `npm ci`, `npm run build` e aplique as migrações pendentes à base local. A primeira usa `node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_nosy_tyger_tiger.sql`. Use `npm run dev` para desenvolvimento. A base local é separada da hospedada.

### Reutilizar o cálculo

O arquivo `calculo.js` exporta funções independentes da interface. No navegador, use `window.FocoMargem`. No Node.js, a partir da pasta que contém o módulo, use o exemplo abaixo.

```js
const F = require('./calculo.js');
const dados = { ...F.exemplo, edicao: '4' };
const r = F.calcular(dados);
if (r.ok) {
  console.log(r.preco);           // 88000 centavos
  console.log(F.moeda(r.preco)); // R$ 880,00
  console.log(F.proposta(dados));
} else {
  console.log(r.erros);
}
```

Use `F.vazio()` para começar do zero. As entradas em reais, horas e percentuais podem ser números ou textos. Para 5%, informe `5`. As saídas monetárias são centavos inteiros. `r.horas` contém centésimos de hora.

O módulo `proposta.js` exporta `criar(dados)`, que seleciona as informações destinadas ao cliente. Passe o resultado a `pdf(modelo)` para obter os bytes do arquivo ou a `mensagem(modelo)` para obter a mensagem. A função `F.proposta` mantém o texto simples para integrações antigas.

### Testar e contribuir

Com Node.js 24, execute `node --test testes.cjs testes-conta.mjs` na raiz do projeto. Os testes de conta usam identidades fictícias e uma base SQLite temporária. A suíte verifica a conta de referência, a precisão em centavos, a validação de entradas, avisos de repetição e os dados incluídos na proposta.

No celular, verifique também se **Salvar** permite reabrir a cópia após recarregar a página. Confira se a proposta copiada omite custos, horas internas, taxas e margem e apresenta apenas a cobertura combinada. Não envie a proposta de teste.

Para relatar problemas, abra uma [issue no GitHub](https://github.com/jessicamarinho298-debug/open-accounting-br/issues). Informe o navegador, passos para reproduzir, valores fictícios, resultado esperado e resultado obtido. Remova dados pessoais de capturas de tela. Para propor uma correção, explique a mudança e inclua um teste reproduzível.

## Registro de mudanças

### 0.3.0-rc.1 · Histórico por conta

A prévia privada aceita cópias na conta e rascunhos locais, com busca, reutilização dos valores e exclusão individual. O servidor atribui cada cópia à identidade autenticada. As versões públicas anteriores permanecem independentes.

### 0.2.0-rc.1 · Versão de teste

Inclui pagamentos à equipe, produção e impressão de álbum, comparação de gráficas, proposta em PDF e mensagem para WhatsApp. Os rascunhos anteriores continuam utilizáveis no mesmo navegador e endereço. Uma prévia em outro domínio usa armazenamento separado.

### 0.1.0 · 27 de dezembro de 2026

Primeira versão para avaliação. Inclui cálculo por horas, custos, taxas e margem, comparação com o equilíbrio, composição do preço, rascunhos locais e proposta em texto.

## Licença

A licença MIT é a proposta para o código original. A escolha ainda aguarda confirmação de quem mantém o projeto. Esta versão de avaliação não inclui uma licença de distribuição.
