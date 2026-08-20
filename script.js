let pedido = 'Olhe a foto deste comprovante e responda em UMA linha, sem escrever mais nada, com 2 pedaços separados por |. Primeiro pedaço: o emoji da categoria, o nome do estabelecimento dentro de <strong>, e depois cada item comprado com seu valor, um por linha usando <br>. Segundo pedaço: o total pago, só o número, com ponto e sempre com duas casas decimais. As categorias são: 🛒 Mercado, 🚗 Transporte, 🍔 Comida, 💊 Saúde, 🎉 Lazer, 🏠 Casa, 💸 Outros. Exemplo de resposta: 🍔 <strong>Padaria Pão Quente</strong><br>Pão — R$ 5,00<br>Leite — R$ 4,50|9.50';

let total = 0;
let totalComprovantes = 0;

// Função para converter a foto em um formato que a IA entende fácil (Base64)
function converterParaBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

async function lerFoto(inputElemento){
    // Se o inputElemento não foi passado, tenta buscar pela classe .foto
    let input = inputElemento || document.querySelector(".foto");

    if (!input || !input.files || input.files.length === 0) {
        console.error("Nenhuma foto selecionada.");
        return;
    }

    let fotoArquivo = input.files[0];

    // Atualiza o texto avisando o usuário
    let elementoContador = document.getElementById("contadorComprovantes") || document.querySelector(".comprovantes-lidos");
    if (elementoContador) {
        elementoContador.innerText = "Lendo comprovante... aguarde ⏳";
    }

    try {
        console.log("Convertendo e enviando foto...");
        let fotoBase64 = await converterParaBase64(fotoArquivo);

        // Envia para a IA do Puter
        let resposta = await puter.ai.chat(pedido, fotoBase64);

        let texto = resposta.message.content;
        let partes = texto.split("|");

        if (partes.length < 2) {
            alert("A IA não conseguiu entender as informações deste cupom.");
            if (elementoContador) elementoContador.innerText = `${totalComprovantes} comprovantes lidos`;
            return;
        }

        // Adiciona o item na tela (se você tiver a div class="lista")
        let lista = document.querySelector(".lista");
        if (lista) {
            lista.innerHTML += `
                <div class="comprovante">
                    <div class="itens">${partes[0]}</div>
                    <div class="total-nota">Total da nota: R$ ${partes[1]}</div>
                </div>
            `;
        }

        // Atualiza o valor Total Gasto
        total += Number(partes[1]);
        let totalElemento = document.querySelector(".total-gasto");
        if (totalElemento) {
            totalElemento.innerHTML = "R$ " + total.toFixed(2).replace('.', ',');
        }

        // Atualiza a quantidade de comprovantes
        totalComprovantes++;
        let textoContador = totalComprovantes === 1 ? "1 comprovante lido" : `${totalComprovantes} comprovantes lidos`;
        
        if (elementoContador) {
            elementoContador.innerText = textoContador;
        }

        console.log("Comprovante lido com sucesso!");

    } catch (erro) {
        console.error("Erro na leitura da IA:", erro);
        alert("Ocorreu um erro ao processar a imagem.");
        if (elementoContador) elementoContador.innerText = `${totalComprovantes} comprovantes lidos`;
    }
}