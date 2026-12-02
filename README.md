# ProvaQR — versão 2 (protótipo v0.2)

Aplicativo web independente para **criar atividades impressas com QR Code integrado**, gerar versões embaralhadas e fotografar no celular a área de respostas da própria prova. Código para uso pedagógico, sem backend. Interface em português do Brasil.

> **Status: protótipo inicial, ainda não homologado para atribuição automática de notas.** É necessário testar o leitor com cartões reais, diferentes câmeras/impressoras/iluminações e confirmar respostas incertas. O modo de alinhamento manual funciona como alternativa quando a detecção automática falha.

## Funcionalidades desta versão

- Criar/importar questões de múltipla escolha. Importação de DOCX, PDF com texto selecionável e TXT é experimental; depois de importar, **revise enunciados, alternativas e resposta correta**.
- Configurar **1 a 40 questões por prova**, **2 a 8 alternativas (A–H)** e **1 a 100 versões**. É possível pedir uma versão diferente para cada estudante. A ordem das questões muda; opcionalmente também a das alternativas.
- Gerar PDF e DOCX por versão ou lotes em ZIP. O QR indica avaliação + versão, mas **não inclui o gabarito**.
- A última página contém questões na parte superior e **um quadro de respostas nos 40% inferiores da mesma página**, com QR Code e quatro marcadores de referência. **Não há folha-resposta separada.** Para 40 questões, a área usa duas colunas.
- Abrir no Android o mesmo site, importar o projeto privado `.json` (com gabaritos), fotografar a última página e conferir as marcações lidas. O leitor tenta encontrar os 4 marcadores; existe ajuste manual de 4 pontos.
- Salvar notas no navegador e exportar CSV (compatível com Excel).

## Atenção: QR Code não corrige sozinho

O QR informa somente de qual **avaliação/versão** é a folha. A correção é feita por análise de imagem das **bolinhas preenchidas** na última página, comparadas com o gabarito que o professor importou no Android. Se o aluno só marcar alternativas ao longo do texto e deixar a grade vazia, o aplicativo **não conseguirá corrigir**. Uma área única de marcações reduz a necessidade de escanear todas as páginas.

## Publicação no GitHub Pages

1. Crie um repositório, por exemplo `provaqr`, no GitHub.
2. Envie todos os arquivos da pasta deste projeto à raiz do repositório, inclusive `.github/workflows/pages.yml` e `example.json`.
3. Vá em **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Abra **Actions** e aguarde a publicação. O endereço será mostrado no deployment; em geral, `https://SEU_USUARIO.github.io/provaqr/`.
5. Abra esse mesmo endereço no PC e no navegador Chrome do Android. O acesso em HTTPS permite o uso normal do seletor de câmera do telefone.

**Privacidade:** o site pode ser público, mas **não envie `Projeto_Privado_ProvaQR.json`, gabaritos ou dados de alunos para seu repositório público**. Armazene esse JSON no celular por canal privado. O gabarito fica nesse arquivo e no armazenamento local do navegador.

## Fluxo de sala de aula para 90 estudantes

No PC: carregue a atividade, defina 20 questões e 4 versões ou 90 individuais, confira respostas, gere PDF/DOCX e imprima. Exporte o projeto privado para o Android. Os alunos preenchem as bolinhas na última página. No Android: abra o site, importe o JSON uma vez, fotografe a última página, confira os itens duvidosos, informe o nome do aluno e salve a nota. Ao terminar, exporte os resultados em CSV.

## Como executar localmente (computador)

É preciso **conexão à internet** para carregar bibliotecas de PDF, Word, QR e importação incluídas por CDN. Não abra o arquivo HTML com clique duplo. Use um pequeno servidor local, por exemplo:

```bash
python3 -m http.server 8000
```

Acesse `http://localhost:8000/`. `npm test` executa os testes do núcleo de leitura, geração de versões e importação. Não é necessário instalar pacotes Node para executar os testes.

## Limites e próximos passos

1. Este MVP usa arquivos do navegador (sem conta, nuvem ou sincronização automática). É preciso transferir o projeto privado do PC para o celular uma vez. Os resultados de cada aparelho ficam no próprio aparelho.
2. O reconhecimento de respostas usa contraste de marcações e quatro marcadores, com recurso de alinhamento manual. **Não há validação ainda com 90 provas reais**, e erros de leitura podem ocorrer. Sempre revise a nota antes de registrá-la oficialmente.
3. Questões com imagens, equações complexas ou tabelas exigem suporte adicional. A versão atual trabalha sobretudo com texto e alternativas simples.
4. **PDF e DOCX possuem páginas com diagramação fixa (páginas como imagens)** para assegurar que a grade e os marcadores de leitura não se movimentem ao imprimir. Para alterar enunciados, faça a edição no aplicativo e gere os arquivos novamente; não edite diretamente o texto no Word. Imprima em A4, em escala de 100%, sem recortes.
5. PDF de importação com colunas ou texto escaneado pode ser interpretado incorretamente; confira tudo no editor. OCR de PDFs escaneados não está implementado.
6. Para proteção mais forte dos dados dos alunos, futuramente será preciso armazenamento criptografado, autenticação e regras claras de retenção; esta edição não deve receber informações sensíveis.
7. A leitura foi testada com amostras sintéticas e deve passar por testes de campo com diferentes impressoras/celulares antes de uso operacional.

## Bibliotecas externas

A interface estática usa bibliotecas carregadas de CDNs públicos: JSZip, jsPDF, qrcodejs, jsQR, Mammoth e PDF.js. Elas não são carregadas nem executadas durante testes Node. Confira licenças individuais antes de distribuir comercialmente. Para uso totalmente offline, será necessário incluir cópias locais dessas bibliotecas e revisar seus avisos de licença.

## Créditos

Protótipo base criado para necessidades de elaboração e correção de atividades escolares no 9º ano. Distribuição sob licença MIT para o código escrito neste projeto; dependências de terceiros têm licenças próprias.

**Importante:** `example.json` contém apenas perguntas fictícias de demonstração; nunca inclua um gabarito real no repositório público. O arquivo privado com as 20 questões originais é entregue em download separado, fora do ZIP do código público.


## Novidades da v0.2

- Cabeçalho de avaliação limpo, numeração destacada, maior consistência tipográfica e espaçamento otimizado.
- Página final integra as últimas questões **na parte superior** e o quadro de respostas **nos 40% inferiores**, eliminando a página extra de marcações em avaliações comuns.
- Layout de bolinhas calculado para 1–40 questões e 2–8 alternativas, com opção de 2 colunas para provas maiores.
- O scanner e o PDF/DOCX agora compartilham a mesma geometria do cartão; os testes sintéticos continuam sendo obrigatórios, mas **não substituem testes com fotos de folhas impressas**.
- O DOCX da v0.2 é **diagramado para impressão, não para editar o texto das questões**. Guarde o projeto privado JSON para revisões.

> **Compatibilidade:** Gere novamente todas as avaliações após atualizar `core.js` e `exporters.js`. Não reutilize folhas impressas de versões antigas do ProvaQR; elas usam posições de marcação diferentes.
