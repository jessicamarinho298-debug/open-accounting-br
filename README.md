# Open Accounting BR

**Foco & Margem** ajuda profissionais de fotografia e vídeo a calcular um orçamento em reais. A ferramenta separa o pagamento pelas horas trabalhadas do resultado que sobra depois de cobrir os custos e as taxas. Estudantes de contabilidade podem conferir cada etapa com uma conta manual.

**English** · Foco & Margem is a Brazilian Portuguese pricing calculator for photographers and videographers. It separates labour from earnings, estimates the break-even and target prices in BRL, and prepares a client quote. All calculations run in your browser.

## Como usar

Abra `index.html` em um navegador moderno com JavaScript ativado. Mantenha os arquivos da aplicação na mesma pasta. No celular, abra a página que hospeda a ferramenta no navegador. Visualizadores de arquivos podem não executar JavaScript.

1. Confira o exemplo de ensaio ou use **Novo orçamento**. No celular, o botão se chama **Novo**. Edite o nome e a entrega pelo lápis.
2. Informe as horas de preparação, captação e edição. Use `1,5` para uma hora e meia. Registre o valor por hora sem as despesas que serão incluídas à parte.
3. Some as despesas diretas, como transporte e assistência. Para equipamentos, inclua aluguel ou parcela de uso. Rateie os custos fixos uma vez. Por exemplo, R$ 400 por mês em dez serviços equivalentes representam R$ 40 por serviço.
4. Informe taxas proporcionais ao preço de venda e margem desejada. Use `0` para itens que não se aplicam. Toque em **Composição do preço** para conferir a conta.
5. Toque em **Ver proposta** para revisar o texto. **Copiar texto** copia a proposta. Quando disponível, **Compartilhar** abre o menu do dispositivo.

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

### Fórmulas e limites

Para um custo total **C**, uma taxa sobre a venda **t** e uma margem desejada **m**, use as duas porcentagens na forma decimal.

- O preço de equilíbrio é `C / (1 − t)`.
- O preço sugerido é `C / (1 − t − m)`.
- O resultado é o preço sugerido menos as taxas em reais e o custo total.

Os cálculos usam centavos, centésimos de hora e centésimos de ponto percentual. Trabalho e taxas são arredondados ao centavo mais próximo, com meio centavo para cima. Os dois preços são arredondados para cima no centavo. O resultado absorve a diferença de arredondamento. A margem efetiva pode variar ligeiramente.

Aceita até duas casas decimais. Use `1234,56` ou `1.234,56` para dinheiro. Valores negativos, campos numéricos vazios e a soma de taxas e margem a partir de 100% bloqueiam a proposta. Os limites por campo são 9.999,99 horas e R$ 999.999,99. O preço máximo é R$ 999.999.999,99.

O aviso de valores iguais ajuda a verificar lançamentos repetidos. Valores iguais podem representar despesas distintas. O cálculo mantém os dois até que você os altere. O rateio é informado por serviço. O modelo não calcula tributos, contratos, descontos progressivos ou regimes fiscais. Os valores do exemplo são fictícios.

## Privacidade

A aplicação funciona no navegador, sem cadastro próprio, dependências externas ou rastreadores. O código da calculadora não envia formulários a um servidor. A hospedagem pode exigir acesso à página.

- **Salvar** cria uma cópia no armazenamento local deste navegador. Use o ícone de pasta **Rascunhos** para reabrir ou excluir cópias. Quem usa o mesmo perfil do navegador pode vê-las. Limpar os dados do site pode removê-las.
- A proposta contém nome do serviço, descrição e preço total. Revise o texto livre antes de compartilhar. Deixe dados pessoais, custos e observações privadas fora desses campos.
- A disponibilidade do armazenamento, da área de transferência e do compartilhamento depende do navegador e do contexto de acesso.

## Para desenvolver

A distribuição contém `index.html`, `estilo.css`, `calculo.js`, `app.js`, `testes.cjs` e este guia. Na edição para hospedagem, os quatro arquivos da aplicação ficam em `dist/`. Para servir localmente com Python 3, execute `python3 -m http.server 8000 --bind 127.0.0.1` na pasta que contém o HTML e abra `http://127.0.0.1:8000/`. A aplicação também funciona sem servidor em navegadores que permitam scripts locais.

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

### Testar e contribuir

Com Node.js 20 ou superior, execute `node --test testes.cjs` na pasta dos testes. A suíte verifica a conta de referência, a precisão em centavos, a validação de entradas, avisos de repetição e os dados incluídos na proposta.

No celular, verifique também se **Salvar** permite reabrir a cópia após recarregar a página. Confira se a proposta copiada omite custos, horas, taxas e margem. Não envie a proposta de teste.

Para relatar problemas, abra uma [issue no GitHub](https://github.com/jessicamarinho298-debug/open-accounting-br/issues). Informe o navegador, passos para reproduzir, valores fictícios, resultado esperado e resultado obtido. Remova dados pessoais de capturas de tela. Para propor uma correção, explique a mudança e inclua um teste reproduzível.

## Registro de mudanças

### 0.1.0 · 27 de dezembro de 2026

Primeira versão para avaliação. Inclui cálculo por horas, custos, taxas e margem, comparação com o equilíbrio, composição do preço, rascunhos locais e proposta em texto.

## Licença

O código original é disponibilizado sob a [licença MIT](LICENSE). Consulte [CONTRIBUTING.md](CONTRIBUTING.md) para contribuir e [SECURITY.md](SECURITY.md) para relatar vulnerabilidades.

## Estado do desenvolvimento

Este repositório contém a versão inicial 0.1.0. A sincronização das funcionalidades de equipe, álbum e PDF da demonstração mais recente ainda está pendente. Consulte [CHANGELOG.md](CHANGELOG.md). Os testes podem ser executados localmente ou pelo GitHub Actions; a presença da configuração não comprova aprovação dos testes.
