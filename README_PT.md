# NEXO v0.7 — respostas compactas, gestos e brincadeiras

Esta versão preserva a conexão do NEXO com o Cloudflare Worker já configurado na v0.6. O endereço salvo no navegador continua na mesma chave de preferências, então não é necessário digitar o endereço do servidor novamente.

## Principais novidades

### Respostas que cabem no visor
- O agente de conversa recebe instruções para responder em até duas frases curtas, aproximadamente 45 palavras e 260 caracteres.
- O Worker limita a geração de texto para reduzir respostas excessivas e tempo de espera.
- A página também faz um segundo limite de segurança: se o modelo responder demais, o visor mostra um trecho curto, em tamanho de fonte adaptado ao texto.
- Digite ou diga **“detalhe”** ou **“continua”** para pedir uma explicação um pouco mais completa. Ela continua compacta.
- O campo de texto aceita perguntas maiores do que na versão anterior; o servidor limita a entrada a 2.400 caracteres.

### Emoções e animações
Foram acrescentados humores como espantado, envergonhado, descolado, travesso, risonho, preocupado, rabugento, tonto, concentrado, brincalhão e bobo.

Novas animações independentes: giro, tremidinha, espiada, comemoração, efeito glitch, corações, aura e movimento de compressão/esticada. Sons originais sintetizados no navegador acompanham algumas reações.

O agente de emoções na Cloudflare pode escolher entre os novos humores e ações. Se ele estiver indisponível, o NEXO ainda usa pequenas regras locais para variar as reações.

### Gestos da câmera
O NEXO usa o Gesture Recognizer do MediaPipe para os sete gestos prontos do modelo:

| Gesto | Reação do NEXO |
|---|---|
| Mão aberta | Responde ao aceno com carinho |
| Polegar para cima | Fica orgulhoso e comemora |
| Sinal de paz | Desvia de uma estrelinha luminosa |
| Punho fechado | Faz uma reação de cumprimento robótico |
| Indicador para cima | Fica concentrado, como se tivesse uma ideia |
| Polegar para baixo | Faz uma expressão de desapontamento brincalhão |
| Sinal de amor | Fica tímido e mostra corações |
| Duas mãos abertas | Faz uma pequena comemoração |

O Face Landmarker também tenta notar sorriso, piscadela e sobrancelhas erguidas. São estimativas visuais, não uma leitura confiável do que alguém sente.

A análise de mãos e rosto acontece localmente no telefone. O vídeo não é enviado ao Worker nem gravado pelo NEXO. Só rótulos simples de eventos podem ser enviados ao agente de emoções. A câmera só funciona depois que o usuário toca em ativar e concede permissão; desligue pelo botão **CÂMERA · DESLIGAR**.

O modelo padrão do MediaPipe fornece as categorias Closed_Fist, Open_Palm, Pointing_Up, Thumb_Down, Thumb_Up, Victory e ILoveYou. Referência: https://developers.google.com/edge/mediapipe/solutions/vision/gesture_recognizer

### Jogos, memes e trends
Comandos novos (fale ou digite):

- **“quiz”** — perguntas rápidas de conhecimentos gerais. Diga “dica” para receber uma pista.
- **“desafio de reflexo”** — espere o NEXO mostrar “AGORA!” e diga a palavra o mais rápido que conseguir. É apenas um jogo de reação na tela, sem movimentos físicos.
- **“desafio de gestos”** ou **“jogo do espelho”** — o NEXO pede um gesto para você mostrar à câmera.
- **“pedra papel tesoura com gesto”** — punho fechado = pedra, mão aberta = papel, sinal de paz = tesoura. Requer câmera ativada.
- **“me mostra um meme”** — escolhe uma reação inspirada em trends de 2026.
- **“Six Seven” ou “67”** — animação numérica brincalhona.
- **“farmar aura”** — efeito de aura.
- **“2016”** — efeito nostálgico/glitch.
- **“morango cravejado”** — efeito de corações e brilho.
- **“Doobie Scoot Canoe”** — balanço original do NEXO.
- **“Haaland” ou “futebol”** — comemoração de gol original.

As referências de tendências foram escolhidas a partir da retrospectiva oficial do TikTok para 2026, publicada em 4 de dezembro de 2026, e da retrospectiva de memes brasileiros de 2026. Tendências mudam rápido; por isso, os efeitos do NEXO são versões originais e não copiam músicas, vídeos ou animações de criadores.

Fontes:
- TikTok Newsroom, “TikTok revela as tendências e os momentos que marcaram 2026 no Brasil e no mundo”: https://newsroom.tiktok.com/tiktok-revela-as-tendncias-e-os-momentos-que-marcaram-2026-no-brasil-e-no-mundo?lang=pt-BR
- Folha de S.Paulo, “67, Mbappé ditador e sabor energético”: https://www1.folha.uol.com.br/blogs/hashtag/2026/12/67-mbappe-ditador-e-sabor-energetico-veja-memes-que-bombaram-nas-buscas-em-2026.shtml

## Atualizar o site GitHub Pages

1. Extraia o ZIP.
2. Envie os arquivos da pasta principal `NEXO_V0.7` para a raiz do repositório, substituindo `index.html`, `app.js`, `styles.css` e `README_PT.md`.
3. Faça **Commit changes**.
4. Abra o site e atualize a página. No computador, use `Ctrl + F5`; no Android, feche e abra novamente o site/atalho.

## Atualizar o Worker Cloudflare (importante para encurtar a resposta gerada)

A página limita o tamanho da resposta mesmo sem atualizar o Worker, mas para a IA gerar respostas curtas desde o início, atualize o código do Worker:

1. Abra **Workers & Pages** na Cloudflare e entre no Worker que já está conectado ao NEXO.
2. Clique em **Edit Code**.
3. No ZIP, abra `servidor-cloudflare/worker.js` no Bloco de Notas.
4. Copie todo o arquivo e substitua todo o código antigo no editor da Cloudflare.
5. Clique em **Deploy**.

Não crie outro Worker. Não apague nem recrie o vínculo **Workers AI** chamado `AI`, a variável `ALLOWED_ORIGIN` ou o endereço que já está salvo no NEXO. Apenas substitua o código e publique. O endereço do Worker continua o mesmo.

## Privacidade e limites

- Microfone e câmera precisam ser ativados por toque e podem ser desligados pelos botões visíveis. O navegador pode suspender esses recursos quando a página fica em segundo plano.
- O reconhecimento de voz depende do navegador e pode usar o serviço de fala do próprio navegador.
- A câmera analisa os quadros localmente e não identifica pessoas.
- A IA de emoções escolhe expressões e reações simuladas; não é consciência nem leitura real de sentimentos.
- A IA de conversa e a IA de emoções usam Workers AI na nuvem. O uso está sujeito à franquia, limites e preços vigentes da Cloudflare. Um responsável deve acompanhar a conta e não ativar cobrança sem verificar os custos.

## Controles

- Deslize de cima para baixo sobre o rosto para abrir o painel.
- No computador: clique com o botão direito ou use `Ctrl + Shift + K`.
- Toque no rosto para carinho; toque duas vezes para empolgação; arraste para os lados para mudar a expressão; arraste para cima para dançar.
- Ative a câmera somente com consentimento das pessoas próximas. O NEXO não guarda nem transmite os vídeos.
