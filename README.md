# Medição técnica

Aplicativo de medição de ambientes para móveis planejados, feito para o iPad com caneta e para funcionar sem sinal.
Desenha paredes, pedra, viga e base, lista o que existe no local, confere esquadro, prumo e nível e salva um arquivo
que os geradores de paredes e de cadernos executivos da Boneto leem.

**Este repositório é público e guarda só o código.** Medições, fotos e nomes de clientes ficam no aparelho de quem mede.
O aplicativo não manda nada para nenhum servidor.

## Instalar no iPad

1. Abra o endereço do aplicativo no Safari, com internet.
2. Toque em Compartilhar e em Adicionar à Tela de Início.
3. Abra pelo ícone **Medição** uma vez, ainda com internet. Dali em diante ele abre sem sinal.

Para tirar uma medição do iPad, toque no botão do alto à direita e escolha **PDF** (para o lojista, o cliente ou quem continua o
trabalho) ou **Arquivo da medição** (para os geradores). Esse segundo arquivo abre de novo no aplicativo, em **Medições > Abrir um arquivo**.

## Como o código está dividido

| Arquivo | O que faz |
|---|---|
| `js/modelo.js` | dados, geometria das paredes, campos de cada cartão, lista do que falta medir |
| `js/contorno.js` | ângulos, dentes, recortes, puxar cantos |
| `js/itens.js` | catálogo do que existe no local |
| `js/desvios.js` | esquadro, prumo, nível e conferências |
| `js/ficha.js` | arquivo que os geradores leem |
| `js/desenho.js`, `js/cotas.js`, `js/elevacao.js`, `js/vista3d.js` | planta, cotas livres, parede de frente e perspectiva |
| `js/toque.js` | caneta, dedo e mouse |
| `js/cartao.js`, `js/topo.js` | cartões e barras |
| `js/escrita.js`, `js/rede.js` | escrita à mão vira número e aprende a letra de quem usa (treino em `treino/`) |
| `js/pdf.js`, `js/relatorio.js`, `js/fontepdf.js` | PDF da medição, feito no aparelho |
| `js/fotos.js`, `js/guarda.js`, `js/lista.js` | fotos, gravação no aparelho, lista de medições |
| `js/instala.js`, `sw.js` | uso sem sinal e versão nova |

Medida digitada nunca muda sozinha. Medida que falta sai como "medir", nunca estimada.

## Depois de mudar qualquer arquivo

```bash
python3 ferramentas/versao.py    # sem isto, quem já instalou não recebe a mudança
python3 testes/sem_sinal.py      # abre, mede, salva e atualiza sem rede
python3 testes/pdf.py           # PDF de medições difíceis
python3 testes/fuzz.py 10        # uso aleatório, à procura de falha
```

Os testes usam Python com Playwright e o Chrome.

## Licenças de terceiros

`js/poligonos.js` é a biblioteca polygon-clipping (MIT). A fonte é a Instrument Sans (SIL Open Font License 1.1).
