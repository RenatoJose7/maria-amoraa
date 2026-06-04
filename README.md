# Maria Amora Cookies — versão premium

Site completo de doceria artesanal para apresentação comercial: página inicial, cardápio, presentes/eventos e retirada/entrega. O layout foi refinado para ter linguagem mais natural, identidade visual consistente, carrossel fotográfico em tela cheia, sacola funcional e fluxo de pedido preparado para WhatsApp.

## Como abrir no VS Code

1. Extraia o arquivo `.zip`.
2. Abra a pasta `maria-amora-cookies-premium` no VS Code.
3. Clique com o botão direito em `index.html` e escolha **Open with Live Server**.

## O que está pronto

- Carrossel principal com fotos reais em fundo completo e textos curtos.
- Logo aplicada em todas as páginas e no rodapé.
- Cardápio com categorias, gramagem/volume, preços e sacola.
- Página de presentes e formulário de orçamento.
- Página de retirada/entrega com endereço apresentado no layout.
- Mensagem de pedido montada automaticamente para WhatsApp.
- Fotografias reais em WebP e crédito de origem no arquivo `CREDITOS-IMAGENS.txt`.

## Dados para substituir antes da publicação real

O endereço e o posicionamento local foram incluídos para a apresentação ficar realista. Antes de publicar para um cliente verdadeiro, confirme o ponto comercial e substitua os dados oficiais no arquivo `site-config.js`.

```js
whatsappNumber: '', // inserir o número oficial com DDI e DDD
instagramUrl: '',    // inserir o perfil oficial
pickupText: 'Rua Salvador Gianetti, 412 • Guaianases, São Paulo',
mapUrl: '...',
```

O número de WhatsApp não foi inventado: enquanto o campo estiver vazio, o site abre a mensagem pronta para compartilhamento, sem encaminhar clientes a um telefone de terceiros.
