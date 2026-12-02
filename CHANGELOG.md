# ProvaQR — atualizações

## v0.2 · Revisão visual e otimização de impressão

- Visual de prova mais profissional (título, professor, cabeçalho, numeração e espaçamentos).
- Quadro de respostas com QR Code ocupando aproximadamente 40% da altura da última página A4.
- As últimas perguntas passam a compartilhar a última página com esse quadro, em vez de existir uma folha de marcações exclusiva, sempre que o tamanho do texto permitir.
- Posições de bolinhas recalculadas para 1–40 questões e 2–8 alternativas; leitura sintética testada.
- PDF e DOCX com paginação visual equivalente para preservar as marcações na impressão.

### Antes de atualizar o aplicativo público

Envie `core.js`, `exporters.js` e `index.html` ao repositório.
Depois, atualize o navegador forçando o recarregamento (Ctrl+Shift+R).
Gere provas **novas**; as marcações impressas na v0.1 não são compatíveis com a geometria da v0.2.

### Limitações

- Provas com uma questão excepcionalmente longa podem exigir uma última página exclusiva para respostas, para não cortar conteúdo.
- O arquivo DOCX v0.2 foi otimizado para imprimir com fidelidade e suas páginas são imagens; edite as questões no aplicativo e exporte novamente.
- Os testes automatizados usam imagens sintéticas. A correção por câmera deve ser conferida em provas impressas reais antes de uso em sala.
