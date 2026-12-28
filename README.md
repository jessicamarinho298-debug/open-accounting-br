# Open Accounting BR

**Foco & Margem** ajuda profissionais de fotografia e vídeo a calcular um orçamento em reais. A ferramenta separa o pagamento pelas horas trabalhadas do resultado que sobra depois de cobrir os custos e as taxas. Estudantes de contabilidade podem conferir cada etapa com uma conta manual.

**English** · Foco & Margem is a Brazilian Portuguese pricing calculator for photographers and videographers. It separates labour from earnings, estimates the break-even and target prices in BRL, and prepares a client quote. All calculations run in your browser.

[Testar a calculadora online](https://foco-e-margem-teste.funnypear64.chatgpt.site/) · [Relatar um problema](https://github.com/jessicamarinho298-debug/open-accounting-br/issues) · [Histórico](CHANGELOG.md)

## Qual versão estou usando?

- **[Versão completa 0.3.0-rc.1](foco-e-margem/EXECUCAO.md)**. A pasta `foco-e-margem/` contém o código da demonstração com login, histórico por conta, banco D1, rascunhos locais, propostas e testes. O guia explica como iniciar o servidor de desenvolvimento com uma conta fictícia e um banco local.
- **Edição estática na raiz**. Abra `index.html` para usar a calculadora sem servidor de contas. As cópias salvas ficam neste navegador. As orientações abaixo se referem a essa edição.
- **[GitHub Pages](https://jessicamarinho298-debug.github.io/open-accounting-br/)** acompanha a versão publicada a partir de `main`. Alterações em revisão podem ainda não aparecer lá. Cada endereço tem seu próprio armazenamento local.

## Como usar a edição estática

Abra `index.html` em um navegador moderno com JavaScript ativado. Mantenha os arquivos da aplicação na mesma pasta. No celular, abra a página que hospeda a ferramenta no navegador. Visualizadores de arquivos podem não executar JavaScript.

1. Confira o exemplo de ensaio ou use **Novo orçamento**. No celular, o botão se chama **Novo**. Edite o nome e a entrega pelo lápis.
2. Informe as horas de preparação, captação e edição. Use `1,5` para uma hora e meia. Registre o valor por hora sem as despesas que serão incluídas à parte.
3. Some as despesas diretas, como transporte e alimentação. Registre cada cachê em **Pagamentos à equipe**. Se já o incluiu em gastos diretos, retire-o de lá antes de detalhar. Para equipamentos, inclua aluguel ou parcela de uso. Rateie os custos fixos uma vez. Por exemplo, R$ 400 por mês em dez serviços equivalentes representam R$ 40 por serviço.
4. Informe taxas proporcionais ao preço de venda e margem desejada. Use `0` para itens que não se aplicam. Toque em **Composição do preço** para conferir a conta.
5. Se houver álbum, escolha **Incluído** ou **À parte** e preencha os custos de produção e impressão. Sem álbum, o preço de referência permanece o mesmo.

### Salvar e consultar

1. Toque em **Salvar** e aguarde a confirmação. Cada salvamento cria uma cópia. Fechar a página sem salvar descarta as últimas alterações.
2. Volte ao mesmo endereço, aparelho e navegador. Abra **Salvos** no celular ou **Meus orçamentos** no computador. Pesquise por serviço ou cliente.
3. Use **Abrir** para recuperar a proposta inteira. Use **Reutilizar valores** para começar outra com os mesmos números, sem o nome do cliente, a identificação da equipe ou os textos comerciais. Confira os valores antes de aplicar as novas condições.

Os rascunhos da versão 0.1.0 continuam legíveis. O PDF usa a data em que for gerado.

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

## Privacidade na edição estática

A aplicação funciona no navegador, sem cadastro próprio, dependências externas ou rastreadores. O código da calculadora não envia formulários a um servidor. A hospedagem pode exigir acesso à página.

- **Salvar** cria uma cópia no armazenamento local deste navegador. Use a pasta de orçamentos para reabrir ou excluir cópias. Quem usa o mesmo perfil do navegador pode vê-las. Limpar os dados do site ou fechar uma sessão privada pode removê-las.
- Os dados comerciais informados também ficam nos rascunhos salvos. Tanto o PDF quanto o texto incluem o serviço, as condições preenchidas, a cobertura e os preços de venda. A ferramenta omite os lançamentos internos da equipe, fornecedores, gastos, horas de preparação, edição, diagramação, taxas e margem. Revise seus campos de texto antes de compartilhar.
- A disponibilidade do armazenamento, da área de transferência e do compartilhamento depende do navegador e do contexto de acesso.

## Para desenvolver a edição estática

Os arquivos da aplicação ficam na raiz — `index.html`, `estilo.css`, `calculo.js`, `proposta.js`, `rascunhos.js` e `app.js`. Não é preciso instalar pacotes. Para servir localmente com Python 3, execute `python3 -m http.server 8000 --bind 127.0.0.1` na pasta que contém o HTML e abra `http://127.0.0.1:8000/`. A aplicação também funciona sem servidor em navegadores que permitam scripts locais.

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

Para a aplicação completa, use Node.js 24 e siga o [guia de execução e testes](foco-e-margem/EXECUCAO.md). Os testes que usam banco de dados rodam em memória, com dados fictícios.

Com Node.js 22 ou superior, execute `node --test testes.cjs` na pasta dos testes. A suíte verifica a conta de referência, a precisão em centavos, a validação de entradas, avisos de repetição, a seleção da gráfica, a privacidade da proposta em PDF e texto e a compatibilidade com rascunhos antigos.

Para reproduzir o [teste de equipe e álbum](https://github.com/jessicamarinho298-debug/open-accounting-br/issues/1), siga o exemplo de R$ 800 acima. Confira os valores com um único cachê de R$ 150 e o álbum à parte. Na proposta, informe prazo e pagamento. No celular, verifique também se **Salvar** permite reabrir a cópia após recarregar a página. Confira se a proposta copiada omite custos, horas internas, taxas e margem e apresenta apenas a cobertura combinada. Baixe o PDF e reabra o arquivo salvo. Para testar o compartilhamento, escolha **Salvar em Arquivos** no iPhone. Não envie a proposta a terceiros.

Para relatar problemas, abra uma [issue no GitHub](https://github.com/jessicamarinho298-debug/open-accounting-br/issues). Informe o navegador, passos para reproduzir, valores fictícios, resultado esperado e resultado obtido. Remova dados pessoais de capturas de tela. Para propor uma correção, explique a mudança e inclua um teste reproduzível.

## Licença

O código original é disponibilizado sob a [licença MIT](LICENSE). Consulte [CONTRIBUTING.md](CONTRIBUTING.md) para contribuir e [SECURITY.md](SECURITY.md) para relatar vulnerabilidades.
