# Treino do leitor de números

1. Baixe o MNIST em `dados/` e, em `f/`, o arquivo `*-latin-400-normal.woff2` de cada pacote `@fontsource/<nome>` de `nomes.txt` (npm). São letras manuscritas de licença aberta.
2. `python3 fontes.py` transforma as letras em traços de caneta. `python3 prepara.py` faz o mesmo com o MNIST.
3. `python3 exemplos.py 800` gera os exemplos. `python3 ajusta.py 9000` ajusta a rede e escreve `rede.json`.
4. `python3 mede.py` faz a prova no próprio aplicativo, com 40 letras que nunca entraram no treino.

A prova usa letras de fonte manuscrita e números do MNIST. Ela não substitui o teste com a caneta na mão.
