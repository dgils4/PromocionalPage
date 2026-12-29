// 

let despesaEditandoId = null;


// Alterna a classe no body e salva a preferência
function toggleTema() {
  const body = document.body;
  const btnTema = document.getElementById('btnTema');
  
  // Alterna a classe 'light-theme' que definimos no CSS
  body.classList.toggle('light-theme');
  const eModoClaro = body.classList.contains('light-theme');

  // Troca o ícone do botão
  if (btnTema) {
    btnTema.textContent = eModoClaro ? '☀️' : '🌙';
  }

  // Guarda a escolha do usuário no navegador
  localStorage.setItem('temaSistema', eModoClaro ? 'claro' : 'escuro');
}

// Aplica o tema salvo assim que a página carrega
function carregarTemaSalvo() {
  const temaSalvo = localStorage.getItem('temaSistema');
  const btnTema = document.getElementById('btnTema');

  if (temaSalvo === 'claro') {
    document.body.classList.add('light-theme');
    if (btnTema) btnTema.textContent = '☀️';
  } else {
    document.body.classList.remove('light-theme');
    if (btnTema) btnTema.textContent = '🌙';
  }
}

// Executa automaticamente ao abrir o sistema
document.addEventListener('DOMContentLoaded', carregarTemaSalvo);












// Abrir o Modal e preencher data/hora atuais por padrão
function abrirModalDespesa(){

  const modal =
    document.getElementById("modalDespesa");

  if(!modal) return;

  // Limpa qualquer edição anterior
  limparModalDespesa();

  // Restaura título
  const titulo =
    document.querySelector(
      "#modalDespesa .modal-header h2"
    );

  if(titulo){
    titulo.textContent =
      "Lançar Nova Despesa";
  }

  // Restaura botão
  const botao =
    document.querySelector(
      "#modalDespesa .btn-salvar"
    );

  if(botao){
    botao.textContent =
      "Salvar Despesa";
  }

  // Carrega profissionais
  carregarProfissionaisDespesa();

  // Data atual
  const hoje = new Date();

  modalData.value =
    hoje.getFullYear() +
    "-" +
    String(
      hoje.getMonth() + 1
    ).padStart(2,"0") +
    "-" +
    String(
      hoje.getDate()
    ).padStart(2,"0");

  // Hora atual
  modalHora.value =
    hoje.toTimeString()
    .substring(0,5);

  modal.style.display =
    "flex";

}


const modalData =
document.getElementById("modalData");

const modalHora =
document.getElementById("modalHora");

const modalValor =
document.getElementById("modalValor");

const modalCategoria =
document.getElementById("modalCategoria");

const modalDescricao =
document.getElementById("modalDescricao");

const modalPagamento =
document.getElementById("modalPagamento");

const barbeiroDespesa =
document.getElementById("barbeiroDespesa");

const modalObservacao =
document.getElementById("modalObservacao");




// Fechar o Modal
function fecharModalDespesa(){

  const modal =
    document.getElementById("modalDespesa");

  limparModalDespesa();

  if(modal){
    modal.style.display = "none";
  }

  const titulo =
    document.querySelector(
      "#modalDespesa .modal-header h2"
    );

  if(titulo){
    titulo.textContent =
      "Lançar Nova Despesa";
  }

  const botao =
    document.querySelector(
      "#modalDespesa .btn-salvar"
    );

  if(botao){
    botao.textContent =
      "Salvar Despesa";
  }

}

async function salvarDespesa(event){

  event.preventDefault();

  abrirLoading(
    despesaEditandoId
      ? "Salvando alterações..."
      : "Salvando despesa..."
  );

  const empresaId =
    Number(localStorage.getItem("empresa_id"));

  const dados = {

    empresa_id: empresaId,

    data:
    modalData.value,

    hora:
    modalHora.value,

    categoria:
    modalCategoria.value,

    descricao:
    modalDescricao.value.trim() ||
    "Sem descrição",

    valor:
    Number(modalValor.value || 0),

    forma_pagamento:
    modalPagamento.value,

    barbeiro:
    barbeiroDespesa.value,

    observacao:
    modalObservacao.value.trim()

  };


  let error = null;


  // =========================
  // EDITANDO
  // =========================

  if(despesaEditandoId){

    const resposta =
      await db
      .from("despesas")
      .update(dados)
      .eq("id", despesaEditandoId)
      .eq("empresa_id", empresaId);

    error = resposta.error;

  }


  // =========================
  // NOVA DESPESA
  // =========================

  else{

    const resposta =
      await db
      .from("despesas")
      .insert([dados]);

    error = resposta.error;

  }

carregarDespesas();
  fecharLoading();


  if(error){

    mostrarToast(
      error.message
    );

    return;

  }


  if(despesaEditandoId){

    mostrarToast(
      "✅ Despesa atualizada"
    );

  }else{

    mostrarToast(
      "✅ Despesa salva"
    );

  }


  // Volta para modo nova despesa
  despesaEditandoId = null;


  fecharModalDespesa();


  document
    .getElementById("formDespesa")
    .reset();


  carregarDespesas();

}


 

async function carregarDespesas(){

  abrirLoading("Carregando...");

  const empresaId =
    Number(localStorage.getItem("empresa_id"));

const campoData =
  document.getElementById(
    "dataDespesa"
  );

if(!campoData){

  fecharLoading();

  console.log(
    "Campo dataDespesa não encontrado"
  );

  return;

}


// Se ainda estiver vazio,
// coloca a data de hoje.

if(!campoData.value){

  const hoje =
    new Date();

  campoData.value =
    hoje.getFullYear() +
    "-" +
    String(
      hoje.getMonth() + 1
    ).padStart(2,"0") +
    "-" +
    String(
      hoje.getDate()
    ).padStart(2,"0");

}


const dataSelecionada =
  campoData.value;

  // ==========================================
  // DATA BASE
  // ==========================================

  const dataBase =
    new Date(
      dataSelecionada + "T00:00:00"
    );

  const ano =
    dataBase.getFullYear();

  const mes =
    dataBase.getMonth();

  const diaSelecionado =
    dataBase.getDate();


  // ==========================================
  // PRIMEIRO E ÚLTIMO DIA DO MÊS
  // ==========================================

  const inicioMes =
    `${ano}-${String(mes + 1).padStart(2,"0")}-01`;

  const ultimoDia =
    new Date(
      ano,
      mes + 1,
      0
    ).getDate();

  const fimMes =
    `${ano}-${String(mes + 1).padStart(2,"0")}-${String(ultimoDia).padStart(2,"0")}`;


  // ==========================================
  // FILTRO DE BARBEIRO
  // ==========================================

  const filtro =
    document.getElementById(
      "filtroBarbeiroDespesa"
    );

  const barbeiroSelecionado =
    filtro
      ? filtro.value
      : "Todos";


  // ==========================================
  // BUSCA AS DESPESAS DO DIA
  // ==========================================

  let query = db
    .from("despesas")
    .select("*")
    .eq("empresa_id", empresaId)
    .eq("data", dataSelecionada)
    .order("hora", {
      ascending: false
    });


  // Filtro de barbeiro na tabela

  if(
    barbeiroSelecionado !== "Todos"
  ){

    query = query.eq(
      "barbeiro",
      barbeiroSelecionado
    );

  }


  // ==========================================
  // BUSCA POR DESCRIÇÃO
  // ==========================================

  const busca =
    document.getElementById(
      "buscaDespesa"
    );

  if(
    busca &&
    busca.value.trim()
  ){

    query = query.ilike(
      "descricao",
      "%" +
      busca.value.trim() +
      "%"
    );

  }


  // ==========================================
  // EXECUTA BUSCA DO DIA
  // ==========================================

  const {
    data,
    error
  } = await query;


  if(error){

    fecharLoading();

    mostrarToast(
      error.message
    );

    console.log(error);

    return;

  }


  // ==========================================
  // BUSCA TODAS AS DESPESAS DO MÊS
  // ==========================================

  const {
    data: despesasMes,
    error: erroMes
  } = await db

    .from("despesas")

    .select(
      "valor, barbeiro, data, categoria"
    )

    .eq(
      "empresa_id",
      empresaId
    )

    .gte(
      "data",
      inicioMes
    )

    .lte(
      "data",
      fimMes
    );


  if(erroMes){

    fecharLoading();

    mostrarToast(
      erroMes.message
    );

    console.log(erroMes);

    return;

  }


  // ==========================================
  // FILTRA O MÊS PELO BARBEIRO
  // ==========================================

  let despesasMesFiltradas =
    despesasMes || [];


  if(
    barbeiroSelecionado !== "Todos"
  ){

    despesasMesFiltradas =
      despesasMesFiltradas.filter(
        item =>
          item.barbeiro ===
          barbeiroSelecionado
      );

  }


  // ==========================================
  // LISTA DA TABELA
  // ==========================================

  const lista =
    document.getElementById(
      "listaDespesas"
    );


  if(!lista){

    fecharLoading();

    console.log(
      "listaDespesas não encontrada"
    );

    return;

  }


  lista.innerHTML = "";


  // ==========================================
  // TOTAIS
  // ==========================================

  let totalDia = 0;

  let totalMes = 0;

  let categorias = {};


  // ==========================================
  // DESPESAS DO DIA
  // ==========================================

  data.forEach(item => {

    const valor =
      Number(item.valor);


    totalDia += valor;


    // Categoria




    // ========================================
    // LINHA DA TABELA
    // ========================================

    lista.innerHTML += `

      <div class="cardDespesa">

        <div class="topoDespesa">

          <strong>
            ${item.categoria}
          </strong>

          <span>
            R$
            ${valor
              .toFixed(2)
              .replace(".",",")}
          </span>

        </div>

        <div>
          📅 ${item.data}
          •
          ${item.hora || ""}
        </div>

        <div>
          👤 ${item.barbeiro || ""}
        </div>

        <div>
          📝 ${item.descricao || ""}
        </div>

        <div>
          💳 ${item.forma_pagamento || ""}
        </div>

        <div class="acoesDespesa">

          <button
            onclick="editarDespesa(${item.id})">

            ✏️

          </button>

          <button
            onclick="excluirDespesa(${item.id})">

            🗑️

          </button>

        </div>

      </div>

    `;

  });


  // ==========================================
  // TOTAL DO MÊS
  // ==========================================

  despesasMesFiltradas.forEach(item => {

    totalMes +=
      Number(item.valor);

  });// ==========================================
// GASTOS POR CATEGORIA DO MÊS
// ==========================================



despesasMesFiltradas.forEach(item => {

  const categoria =
    item.categoria &&
    item.categoria.trim()
      ? item.categoria.trim()
      : "Outros";

  const valor =
    Number(item.valor) || 0;

  if(!categorias[categoria]){
    categorias[categoria] = 0;
  }

  categorias[categoria] += valor;

});


  // ==========================================
  // GASTOS DO DIA
  // ==========================================

  const gastosDia =
    document.getElementById(
      "gastosDia"
    );

  if(gastosDia){

    gastosDia.textContent =
      "R$ " +
      totalDia
        .toFixed(2)
        .replace(".",",");

  }


  // ==========================================
  // QUANTIDADE DE DESPESAS
  // ==========================================

  const quantidadeGastos =
    document.getElementById(
      "quantidadeGastos"
    );

  if(quantidadeGastos){

    quantidadeGastos.textContent =
      data.length;

  }


  // ==========================================
  // GASTOS DO MÊS
  // ==========================================

  const gastosMes =
    document.getElementById(
      "gastosMes"
    );

  if(gastosMes){

    gastosMes.textContent =
      "R$ " +
      totalMes
        .toFixed(2)
        .replace(".",",");

  }


  // ==========================================
  // MÉDIA DIÁRIA
  // ==========================================

  const mediaGastos =
    document.getElementById(
      "mediaGastos"
    );

  if(mediaGastos){

    const media =
      totalMes /
      Math.max(
        1,
        diaSelecionado
      );

    mediaGastos.textContent =
      "R$ " +
      media
        .toFixed(2)
        .replace(".",",");

  }


  // ==========================================
  // RESUMO POR CATEGORIA
  // ==========================================

  const resumo =
  document.getElementById(
    "resumoCategorias"
  );

if(resumo){

  resumo.innerHTML = "";

  Object.entries(categorias)
    .forEach(([categoria, valor]) => {

      resumo.innerHTML += `

        <div class="linhaCategoria">

          <span>
            ${categoria}
          </span>

          <strong>
            R$ ${valor
              .toFixed(2)
              .replace(".",",")}
          </strong>

        </div>

      `;

    });


  }


  // ==========================================
  // FINAL
  // ==========================================

  fecharLoading();

}












async function carregarProfissionaisDespesa(){

  const empresaId =
    Number(localStorage.getItem("empresa_id"));

  const select =
    document.getElementById(
      "barbeiroDespesa"
    );

  if(!select) return;

  select.innerHTML =
    '<option value="" disabled>Selecione o barbeiro</option>';

  const { data, error } =
    await db
      .from("profissionais")
      .select("*")
      .eq("empresa_id", empresaId)
      .order("nome");

  if(error){

    console.log(error);

    return;

  }

  data.forEach(prof => {

    select.innerHTML += `
      <option value="${prof.nome}">
        ${prof.nome}
      </option>
    `;

  });


  // ==========================================
  // RECUPERA BARBEIRO SALVO
  // ==========================================

  const barbeiroSalvo =
    localStorage.getItem(
      "barbeiroDespesa"
    );

  if(
    barbeiroSalvo &&
    [...select.options].some(
      option =>
        option.value === barbeiroSalvo
    )
  ){

    select.value =
      barbeiroSalvo;

  } else {

    select.value = "";

  }

}

async function carregarProfissionaisFiltroDespesa(){

  const empresaId =
    Number(localStorage.getItem("empresa_id"));

  const filtro =
    document.getElementById(
      "filtroBarbeiroDespesa"
    );

  if(!filtro) return;

  filtro.innerHTML = `
    <option value="Todos">
      Todos os barbeiros
    </option>
  `;

  const { data, error } = await db
    .from("profissionais")
    .select("nome")
    .eq("empresa_id", empresaId)
    .order("nome");

  if(error){

    console.log(
      "Erro ao carregar barbeiros:",
      error
    );

    return;
  }

  data.forEach(prof => {

    filtro.innerHTML += `
      <option value="${prof.nome}">
        ${prof.nome}
      </option>
    `;

  });

}

async function excluirDespesa(id){

  const confirmar =
    confirm("Deseja realmente excluir esta despesa?");

  if(!confirmar) return;

  abrirLoading("Excluindo...");

  const empresaId =
    Number(localStorage.getItem("empresa_id"));

  const { error } = await db
    .from("despesas")
    .delete()
    .eq("id", id)
    .eq("empresa_id", empresaId);

  if(error){

    fecharLoading();

    mostrarToast(error.message);

    return;
  }

  fecharLoading();

  mostrarToast("🗑️ Despesa excluída");

  carregarDespesas();
}


async function editarDespesa(id){

  abrirLoading("Carregando despesa...");

  const empresaId =
    Number(localStorage.getItem("empresa_id"));


  // ==========================================
  // BUSCA A DESPESA
  // ==========================================

  const {
    data,
    error
  } = await db
    .from("despesas")
    .select("*")
    .eq("id", id)
    .eq("empresa_id", empresaId)
    .single();


  if(error){

    fecharLoading();

    mostrarToast(
      error.message
    );

    console.log(error);

    return;

  }


  // ==========================================
  // MODO EDIÇÃO
  // ==========================================

  despesaEditandoId = id;


  // ==========================================
  // ABRE O MODAL
  // ==========================================

  const modal =
    document.getElementById(
      "modalDespesa"
    );

  if(!modal){

    fecharLoading();

    return;

  }

  modal.style.display = "flex";


  // ==========================================
  // CARREGA PROFISSIONAIS PRIMEIRO
  // ==========================================

  await carregarProfissionaisDespesa();


  // ==========================================
  // PREENCHER CAMPOS
  // ==========================================

  modalData.value =
    data.data || "";

  modalHora.value =
    data.hora || "";

  modalValor.value =
    data.valor || "";

  modalCategoria.value =
    data.categoria || "";

  modalDescricao.value =
    data.descricao || "";

  modalPagamento.value =
    data.forma_pagamento || "";


  // ==========================================
  // BARBEIRO
  // ==========================================

  if(barbeiroDespesa){

    barbeiroDespesa.value =
      data.barbeiro || "";

  }


  modalObservacao.value =
    data.observacao || "";


  // ==========================================
  // ALTERA TÍTULO
  // ==========================================

  const titulo =
    document.querySelector(
      "#modalDespesa .modal-header h2"
    );

  if(titulo){

    titulo.textContent =
      "Editar Despesa";

  }


  // ==========================================
  // ALTERA BOTÃO
  // ==========================================

  const botao =
    document.querySelector(
      "#modalDespesa .btn-salvar"
    );

  if(botao){

    botao.textContent =
      "Salvar Alterações";

  }


  fecharLoading();

}


function limparModalDespesa(){

  const ids = [
    "modalData",
    "modalHora",
    "modalValor",
    "modalCategoria",
    "modalDescricao",
    "modalPagamento",
    "barbeiroDespesa",
    "modalObservacao"
  ];

  ids.forEach(id => {

    const campo =
      document.getElementById(id);

    if(!campo) return;

    if(campo.tagName === "SELECT"){
      campo.selectedIndex = 0;
    }else{
      campo.value = "";
    }

  });

  despesaEditandoId = null;

}

function inicializarDataDespesas(){

  const input =
    document.getElementById(
      "dataDespesa"
    );

  if(!input) return;

  const hoje =
    new Date();

  const data =
    hoje.getFullYear() +
    "-" +
    String(
      hoje.getMonth() + 1
    ).padStart(2,"0") +
    "-" +
    String(
      hoje.getDate()
    ).padStart(2,"0");

  input.value = data;

}

function alterarDataDespesa(dias){

  const input =
    document.getElementById(
      "dataDespesa"
    );

  if(!input || !input.value)
    return;

  const data =
    new Date(
      input.value + "T00:00:00"
    );

  data.setDate(
    data.getDate() + dias
  );

  input.value =
    data.getFullYear() +
    "-" +
    String(
      data.getMonth() + 1
    ).padStart(2,"0") +
    "-" +
    String(
      data.getDate()
    ).padStart(2,"0");

  carregarDespesas();

}


function salvarBarbeiroDespesa(){

  const select =
    document.getElementById(
      "barbeiroDespesa"
    );

  if(!select) return;

  if(select.value){

    localStorage.setItem(
      "barbeiroDespesa",
      select.value
    );

  }

}


/* =========================================================
   CÁLCULO DO PLANO MENSAL
========================================================= */

async function calcularFechamentoPlano(){

  const dataInicial =
    document.getElementById("calculoDataInicial").value;

  const dataFinal =
    document.getElementById("calculoDataFinal").value;

  const poteCabelo =
    Number(
      document.getElementById("poteCabelo").value || 0
    );

  const poteBarba =
    Number(
      document.getElementById("poteBarba").value || 0
    );

  const resultado =
    document.getElementById("resultadoCalculoPlano");


  /* ==========================
     VALIDAÇÕES
  ========================== */

  if(!dataInicial || !dataFinal){

    resultado.innerHTML = `
      <div class="semResultadoCalculo">
        ⚠️ Informe a data inicial e a data final.
      </div>
    `;

    return;
  }


  if(dataInicial > dataFinal){

    resultado.innerHTML = `
      <div class="semResultadoCalculo">
        ⚠️ A data inicial não pode ser maior que a data final.
      </div>
    `;

    return;
  }


  if(poteCabelo < 0 || poteBarba < 0){

    resultado.innerHTML = `
      <div class="semResultadoCalculo">
        ⚠️ O valor dos potes não pode ser negativo.
      </div>
    `;

    return;
  }


  resultado.innerHTML = `
    <div class="semResultadoCalculo">
      Calculando...
    </div>
  `;


  /* ==========================
     BUSCAR ATENDIMENTOS
  ========================== */

  const { data, error } = await db
    .from("atendimentos")
.select(`
  id,
  data,
  hora,
  barbeiro,
  servico,
  tipo_cliente,
  forma_pagamento,
  cliente_id,
  nome_cliente
`)
    
    .eq("empresa_id", empresaId)
    .eq("tipo_cliente", "plano")
    .gte("data", dataInicial)
    .lte("data", dataFinal)
    .order("data")
    .order("hora");


  if(error){

    console.error(error);

    resultado.innerHTML = `
      <div class="semResultadoCalculo">
        ❌ Erro ao buscar os atendimentos.<br><br>
        ${error.message}
      </div>
    `;

    return;
  }


  /* ==========================
     CONTADORES
  ========================== */

  const servicos = {

  Cabelo: {
    total: 0,
    profissionais: {}
  },

  Barba: {
    total: 0,
    profissionais: {}
  },

  PlanoMensal: {
    Cabelo: 0,
    Barba: 0
  },

  PlanoCombo: {
    Cabelo: 0,
    Barba: 0
  }

};


  /* ==========================
     PROCESSAR ATENDIMENTOS
  ========================== */

  data.forEach(atendimento => {

    if(!atendimento.servico){
      return;
    }


    const barbeiro =
      atendimento.barbeiro || "Sem profissional";


    /*
      O campo servico pode conter:

      Cabelo

      ou

      Cabelo, Barba

      ou

      Cabelo, Barba, Sobrancelha
    */

    const listaServicos =
      atendimento.servico
        .split(",")
        .map(s => s.trim());

    const modalidade =
  atendimento.forma_pagamento === "Plano Mensal Combo"
    ? "PlanoCombo"
    : "PlanoMensal";


    listaServicos.forEach(servico => {

      /*
        SOMENTE CABELO E BARBA
      */

      let nomeServico = null;


if(
  servico.toLowerCase() === "máquina e tesoura"
){

  nomeServico = "Cabelo";

}
else if(
  servico.toLowerCase() === "barba"
){

  nomeServico = "Barba";

}


      /*
        Ignora qualquer outro serviço
      */

      if(!nomeServico){
        return;
      }

if(nomeServico === "Cabelo"){
  servicos[modalidade].Cabelo++;
}

if(nomeServico === "Barba"){
  servicos[modalidade].Barba++;
}




      /*
        Soma serviço
      */

      servicos[nomeServico].total++;


      /*
        Soma profissional
      */

      if(
        !servicos[nomeServico]
          .profissionais[barbeiro]
      ){

        servicos[nomeServico]
          .profissionais[barbeiro] = 0;

      }


      servicos[nomeServico]
        .profissionais[barbeiro]++;

    });

  });


  /* ==========================
     CALCULAR VALOR POR SERVIÇO
  ========================== */

  let valorPorCabelo = 0;
  let valorPorBarba = 0;


  if(servicos.Cabelo.total > 0){

    valorPorCabelo =
      poteCabelo /
      servicos.Cabelo.total;

  }


  if(servicos.Barba.total > 0){

    valorPorBarba =
      poteBarba /
      servicos.Barba.total;

  }


  /* ==========================
     TOTAIS DOS PROFISSIONAIS
  ========================== */

  const totais = {};


  function adicionarTotal(
    profissional,
    valor
  ){

    if(!totais[profissional]){
      totais[profissional] = 0;
    }

    totais[profissional] += valor;

  }


  Object.entries(
    servicos.Cabelo.profissionais
  ).forEach(
    ([profissional, quantidade]) => {

      adicionarTotal(
        profissional,
        quantidade * valorPorCabelo
      );

    }
  );


  Object.entries(
    servicos.Barba.profissionais
  ).forEach(
    ([profissional, quantidade]) => {

      adicionarTotal(
        profissional,
        quantidade * valorPorBarba
      );

    }
  );


  /* ==========================
     MONTAR RESULTADO
  ========================== */

  let html = "";


  /* ---------- CABELO ---------- */

  html += `
    <div class="blocoServicoCalculo">

      <h3>✂️ Cabelo</h3>

      <div class="infoServicoCalculo">

        Total de serviços:
        <strong>
          ${servicos.Cabelo.total}
        </strong>

        <br>

        Valor do pote:
        <strong>
          R$ ${formatarDinheiro(poteCabelo)}
        </strong>

        <br>

        Valor por cabelo:
        <strong>
          R$ ${formatarDinheiro(valorPorCabelo)}
        </strong>

      </div>
  `;


  if(
    Object.keys(
      servicos.Cabelo.profissionais
    ).length === 0
  ){

    html += `
      <div>
        Nenhum cabelo realizado no período.
      </div>
    `;

  }
  else{

    Object.entries(
      servicos.Cabelo.profissionais
    ).forEach(
      ([profissional, quantidade]) => {

        const valor =
          quantidade * valorPorCabelo;


        html += `
          <div class="linhaProfissionalCalculo">

            <span>
              ${profissional}
              <small>
                (${quantidade})
              </small>
            </span>

            <strong>
              R$ ${formatarDinheiro(valor)}
            </strong>

          </div>
        `;

      }
    );

  }


  html += `
    </div>
  `;


  /* ---------- BARBA ---------- */

  html += `
    <div class="blocoServicoCalculo">

      <h3>🧔 Barba</h3>

      <div class="infoServicoCalculo">

        Total de serviços:
        <strong>
          ${servicos.Barba.total}
        </strong>

        <br>

        Valor do pote:
        <strong>
          R$ ${formatarDinheiro(poteBarba)}
        </strong>

        <br>

        Valor por barba:
        <strong>
          R$ ${formatarDinheiro(valorPorBarba)}
        </strong>

      </div>
  `;


  if(
    Object.keys(
      servicos.Barba.profissionais
    ).length === 0
  ){

    html += `
      <div>
        Nenhuma barba realizada no período.
      </div>
    `;

  }
  else{

    Object.entries(
      servicos.Barba.profissionais
    ).forEach(
      ([profissional, quantidade]) => {

        const valor =
          quantidade * valorPorBarba;


        html += `
          <div class="linhaProfissionalCalculo">

            <span>
              ${profissional}
              <small>
                (${quantidade})
              </small>
            </span>

            <strong>
              R$ ${formatarDinheiro(valor)}
            </strong>

          </div>
        `;

      }
    );

  }


  html += `
    </div>
  `;


  /* ==========================
     TOTAL DOS PROFISSIONAIS
  ========================== */

  html += `
    <div class="totalProfissionaisCalculo">

      <h3>💰 Total a receber</h3>
  `;


  const profissionais =
    Object.keys(totais)
      .sort();


  if(profissionais.length === 0){

    html += `
      <div class="semResultadoCalculo">
        Nenhum serviço encontrado.
      </div>
    `;

  }
  else{

    profissionais.forEach(
      profissional => {

        html += `
          <div class="totalProfissional">

            <span>
              ${profissional}
            </span>

            <strong>
              R$ ${formatarDinheiro(
                totais[profissional]
              )}
            </strong>

          </div>
        `;

      }
    );

  }


  html += `
    </div>
  `;


  resultado.innerHTML = html;

}


/* =========================================================
   FORMATA DINHEIRO
========================================================= */

function formatarDinheiro(valor){

  return Number(valor || 0)
    .toFixed(2)
    .replace(".", ",");

}


async function desativarPlanoVencimento(id, nome){

  const confirmar =
    confirm(
      `Deseja desativar o plano de "${nome}"?`
    );

  if(!confirmar) return;

  const { error } =
    await db
      .from("clientes")
      .update({
        status_plano: "inativo"
      })
      .eq("empresa_id", empresaId)
      .eq("id", id);

  if(error){

    console.log(error);

    mostrarToast(
      "Erro ao desativar o plano."
    );

    return;
  }

  mostrarToast(
    "Plano desativado."
  );

  abrirVencimentos();

}





carregarProfissionaisFiltroDespesa()





/* =========================================================
   📚 E-BOOK — BIBLIOTECA PDF + ÍNDICE CSV
   Implementação isolada para manter script.js intacto.
========================================================= */
const EBOOK_BUCKET = "biblioteca-ebooks";
let ebookMaterials = [];
let ebookCurrentMaterial = null;
let ebookCurrentPdf = null;
let ebookCurrentPdfUrl = null;
let ebookShortcuts = [];
let ebookCurrentPage = 1;
let ebookScale = 1.25;
let ebookLoadingMaterialId = null;

// Abre a tela E-book pelo menu lateral.
function abrirEbook(){
  if(typeof fecharMenu === "function") fecharMenu();
  if(typeof abrirTela === "function"){
    abrirTela("telaEbook");
  }else{
    const tela=document.getElementById("telaEbook");
    if(tela){
      document.querySelectorAll(".telaSistema").forEach(el=>el.classList.remove("ativa"));
      tela.classList.add("ativa");
      tela.style.display="block";
    }
  }
  ebookInicializar();
}

function ebookDbClient(){
  if(typeof db === "undefined" || !db?.storage) {
    throw new Error("Conexão com Supabase indisponível. Confira o arquivo supabase.js.");
  }
  return db;
}
function ebookEmpresaId(){
  if(typeof empresaId === "undefined" || empresaId === null || empresaId === "") {
    throw new Error("Não foi possível identificar a empresa logada.");
  }
  return String(empresaId);
}
function ebookSafeFileName(name){
  return String(name||"arquivo").normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .replace(/[^a-zA-Z0-9._-]/g,"_").slice(0,100);
}
function ebookEsc(valor){
  return String(valor??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function ebookStatus(mensagem,tipo=""){
  const el=document.getElementById("ebookUploadStatus");
  if(!el)return;
  el.textContent=mensagem;
  el.className="ebook-status "+(tipo==="error"?"ebook-error":tipo==="success"?"ebook-success":"");
}
async function ebookInicializar(){
  try{
    if(typeof pdfjsLib==="undefined") throw new Error("O visualizador PDF não carregou. Atualize a página e tente novamente.");
    pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    ebookDbClient();
    ebookEmpresaId();
    await ebookCarregarMateriais();
  }catch(error){
    const lista=document.getElementById("ebookShortcutsList");
    if(lista) lista.innerHTML='<div class="ebook-empty">'+ebookEsc(error.message||error)+'</div>';
  }
}
function ebookMostrarCadastro(){
  document.getElementById("ebookLibraryScreen").classList.add("hidden");
  document.getElementById("ebookUploadScreen").classList.remove("hidden");
}
function ebookMostrarBiblioteca(){
  document.getElementById("ebookUploadScreen").classList.add("hidden");
  document.getElementById("ebookLibraryScreen").classList.remove("hidden");
}
async function ebookCarregarMateriais(){
  const {data,error}=await ebookDbClient().from("ebook_materiais")
    .select("id,empresa_id,titulo,pdf_path,csv_path,shortcuts,total_paginas,created_at")
    .eq("empresa_id",ebookEmpresaId()).order("created_at",{ascending:false});
  if(error) throw error;
  ebookMaterials=data||[];
  ebookRenderMateriais();
  if(ebookMaterials.length){
    const anterior=ebookMaterials.find(item=>item.id===ebookLoadingMaterialId);
    await ebookAbrirMaterial((anterior||ebookMaterials[0]).id);
  }else{
    ebookCurrentMaterial=null; ebookCurrentPdf=null; ebookCurrentPdfUrl=null; ebookShortcuts=[];
    document.getElementById("ebookLibraryTitle").textContent="Atalhos";
    document.getElementById("ebookShortcutsList").innerHTML='<div class="ebook-empty">Nenhum PDF cadastrado. Clique em “Cadastrar PDF” para começar.</div>';
  }
}
function ebookRenderMateriais(){
  const el=document.getElementById("ebookMaterialsList");
  if(!ebookMaterials.length){
    el.innerHTML='<div class="ebook-empty">Nenhum material cadastrado ainda.</div>';
    return;
  }
  el.innerHTML=ebookMaterials.map(item=>`
    <div class="ebook-material">
      <div><strong>${ebookEsc(item.titulo)}</strong><p>${item.total_paginas||"—"} páginas</p></div>
      <div class="ebook-row" style="flex:0 0 auto">
        <button class="ebook-btn ebook-primary" type="button" onclick="ebookAbrirMaterial('${item.id}')">Visualizar</button>
        <button class="ebook-btn ebook-danger" type="button" onclick="ebookExcluirMaterial('${item.id}')">Excluir</button>
      </div>
    </div>`).join("");
}
function ebookParseCSV(texto){
  const primeira=(texto.split(/\r?\n/).find(linha=>linha.trim())||"");
  const delimitador=primeira.split(";").length>primeira.split(",").length?";":",";
  const linhas=[]; let linha=[],celula="",aspas=false;
  for(let i=0;i<texto.length;i++){
    const c=texto[i],prox=texto[i+1];
    if(c==='"'&&aspas&&prox==='"'){celula+='"';i++;}
    else if(c==='"'){aspas=!aspas;}
    else if(c===delimitador&&!aspas){linha.push(celula.trim());celula="";}
    else if((c==="\n"||c==="\r")&&!aspas){
      if(c==="\r"&&prox==="\n")i++;
      linha.push(celula.trim());
      if(linha.some(v=>v!==""))linhas.push(linha);
      linha=[];celula="";
    }else celula+=c;
  }
  linha.push(celula.trim());
  if(linha.some(v=>v!==""))linhas.push(linha);
  if(linhas.length<2)throw new Error("CSV sem linhas de dados.");
  const normalizar=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9_]/g,"");
  const cabecalhos=linhas[0].map(normalizar);
  const indice=(...nomes)=>cabecalhos.findIndex(h=>nomes.includes(h));
  const ni=indice("numero","number","codigo"),ti=indice("titulo","title","nome"),pi=indice("pagina_pdf","pagina","page","pdf_page");
  if(ti<0||pi<0)throw new Error("Não encontrei as colunas obrigatórias titulo e pagina_pdf.");
  const ci=indice("categoria","category"),di=indice("descricao","description");
  const saida=linhas.slice(1).map(r=>({
    numero:ni>=0?(r[ni]||""):"",
    titulo:r[ti]||"",
    categoria:ci>=0?(r[ci]||""):"",
    descricao:di>=0?(r[di]||""):"",
    pagina_pdf:Number(String(r[pi]||"").replace(",","."))
  })).filter(item=>item.titulo&&Number.isInteger(item.pagina_pdf)&&item.pagina_pdf>0);
  if(!saida.length)throw new Error("Nenhum atalho válido encontrado no CSV.");
  return saida;
}
async function ebookUploadMaterial(){
  const titulo=document.getElementById("ebookMaterialTitle").value.trim();
  const pdf=document.getElementById("ebookPdfFile").files[0];
  const csv=document.getElementById("ebookCsvFile").files[0];
  if(!titulo||!pdf||!csv){ebookStatus("Informe o nome e selecione os dois arquivos.","error");return;}
  if(!csv.name.toLowerCase().endsWith(".csv")){ebookStatus("Selecione um arquivo CSV.","error");return;}
  if(pdf.type!=="application/pdf"){ebookStatus("O primeiro arquivo precisa ser PDF.","error");return;}
  let pdfPath=null,csvPath=null,registroId=null;
  const client=ebookDbClient(),empresa=ebookEmpresaId(),id=crypto.randomUUID();
  const pasta=`${empresa}/${id}`;
  try{
    ebookStatus("Lendo e validando o CSV...");
    const atalhos=ebookParseCSV(await csv.text());
    const documento=await pdfjsLib.getDocument({data:await pdf.arrayBuffer()}).promise;
    const invalidos=atalhos.filter(item=>item.pagina_pdf>documento.numPages);
    if(invalidos.length)throw new Error(`O CSV aponta para páginas que não existem no PDF. O PDF tem ${documento.numPages} páginas.`);
    const pdfName=ebookSafeFileName(pdf.name),csvName=ebookSafeFileName(csv.name);
    pdfPath=`${pasta}/${pdfName}`; csvPath=`${pasta}/${csvName}`;
    ebookStatus("Enviando PDF para o Supabase Storage...");
    const upPdf=await client.storage.from(EBOOK_BUCKET).upload(pdfPath,pdf,{contentType:"application/pdf",upsert:false});
    if(upPdf.error)throw upPdf.error;
    ebookStatus("Enviando CSV para o Supabase Storage...");
    const upCsv=await client.storage.from(EBOOK_BUCKET).upload(csvPath,csv,{contentType:"text/csv",upsert:false});
    if(upCsv.error)throw upCsv.error;
    ebookStatus("Registrando material no banco de dados...");
    const {data,error}=await client.from("ebook_materiais").insert({
      id,empresa_id:empresa,titulo,pdf_path:pdfPath,csv_path:csvPath,
      shortcuts:atalhos,total_paginas:documento.numPages
    }).select("id").single();
    if(error)throw error;
    registroId=data.id;
    ebookStatus(`Material enviado! ${atalhos.length} atalhos e ${documento.numPages} páginas.`,"success");
    document.getElementById("ebookMaterialTitle").value="";
    document.getElementById("ebookPdfFile").value="";
    document.getElementById("ebookCsvFile").value="";
    ebookLoadingMaterialId=registroId;
    await ebookCarregarMateriais();
    ebookMostrarBiblioteca();
  }catch(error){
    // Remove uploads parciais se alguma etapa posterior falhar.
    if(!registroId){
      const paths=[pdfPath,csvPath].filter(Boolean);
      if(paths.length) await client.storage.from(EBOOK_BUCKET).remove(paths).catch(()=>{});
    }
    ebookStatus(error.message||String(error),"error");
  }
}
async function ebookExcluirMaterial(id){
  const material=ebookMaterials.find(item=>item.id===id);
  if(!material||!confirm(`Excluir "${material.titulo}" do Supabase?`))return;
  try{
    const client=ebookDbClient();
    const {error}=await client.from("ebook_materiais").delete().eq("id",id).eq("empresa_id",ebookEmpresaId());
    if(error)throw error;
    const paths=[material.pdf_path,material.csv_path].filter(Boolean);
    if(paths.length){
      const {error:storageError}=await client.storage.from(EBOOK_BUCKET).remove(paths);
      if(storageError)console.warn("Registro excluído, mas houve falha ao remover arquivos:",storageError);
    }
    if(ebookCurrentMaterial?.id===id){ebookCurrentMaterial=null;ebookCurrentPdf=null;ebookCurrentPdfUrl=null;ebookShortcuts=[];}
    await ebookCarregarMateriais();
  }catch(error){alert("Não foi possível excluir o material: "+(error.message||error));}
}
// Cache local persistente dos PDFs (IndexedDB). O Supabase continua sendo a origem oficial.
const EBOOK_CACHE_DB = "losvisionarios_ebook_cache";
const EBOOK_CACHE_STORE = "pdfs";
function ebookCacheOpen(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open(EBOOK_CACHE_DB,1);
    req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(EBOOK_CACHE_STORE))req.result.createObjectStore(EBOOK_CACHE_STORE,{keyPath:"id"});};
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error||new Error("Não foi possível abrir o cache local."));
  });
}
async function ebookCacheGet(id){
  const dbLocal=await ebookCacheOpen();
  return new Promise((resolve,reject)=>{
    const tx=dbLocal.transaction(EBOOK_CACHE_STORE,"readonly");
    const req=tx.objectStore(EBOOK_CACHE_STORE).get(id);
    req.onsuccess=()=>{dbLocal.close();resolve(req.result?.pdf||null);};
    req.onerror=()=>{dbLocal.close();reject(req.error);};
  });
}
async function ebookCachePut(id,pdf){
  const dbLocal=await ebookCacheOpen();
  return new Promise((resolve,reject)=>{
    const tx=dbLocal.transaction(EBOOK_CACHE_STORE,"readwrite");
    tx.objectStore(EBOOK_CACHE_STORE).put({id,pdf,savedAt:Date.now()});
    tx.oncomplete=()=>{dbLocal.close();resolve(true);};
    tx.onerror=()=>{dbLocal.close();reject(tx.error||new Error("Falha ao salvar PDF no cache."));};
    tx.onabort=()=>{dbLocal.close();reject(tx.error||new Error("Cache local indisponível."));};
  });
}
async function ebookObterPdfLocal(material){
  // Se já foi baixado antes, abre diretamente os bytes locais.
  try{
    const salvo=await ebookCacheGet(material.id);
    if(salvo)return salvo instanceof ArrayBuffer?salvo:await salvo.arrayBuffer?.()||salvo;
  }catch(e){console.warn("Cache local indisponível; usando Supabase.",e);}
  const {data,error}=await ebookDbClient().storage.from(EBOOK_BUCKET).createSignedUrl(material.pdf_path,3600);
  if(error)throw error;
  ebookCurrentPdfUrl=data.signedUrl;
  const resposta=await fetch(ebookCurrentPdfUrl);
  if(!resposta.ok)throw new Error("Não foi possível baixar o PDF do Supabase.");
  const bytes=await resposta.arrayBuffer();
  try{await ebookCachePut(material.id,bytes);}
  catch(e){console.warn("PDF aberto, mas não foi possível guardar cópia local.",e);}
  return bytes;
}

async function ebookAbrirMaterial(id){
  if(ebookLoadingMaterialId===id)return;
  ebookLoadingMaterialId=id;
  try{
    const material=ebookMaterials.find(item=>item.id===id);
    if(!material)throw new Error("Material não encontrado.");
    ebookCurrentMaterial=material;
    ebookShortcuts=material.shortcuts||[];
    ebookCurrentPage=1; ebookScale=1.25;
    document.getElementById("ebookLibraryTitle").textContent=material.titulo;
    document.getElementById("ebookLibraryScreen").classList.remove("hidden");
    document.getElementById("ebookUploadScreen").classList.add("hidden");
    document.getElementById("ebookSearchShortcuts").value="";
    ebookRenderAtalhos();
    const pdfBytes=await ebookObterPdfLocal(material);
    ebookCurrentPdf=await pdfjsLib.getDocument({data:pdfBytes}).promise;
  }catch(error){
    ebookCurrentPdf=null;
    alert("Não foi possível abrir o PDF: "+(error.message||error));
  }finally{
    ebookLoadingMaterialId=null;
  }
}
function ebookRenderAtalhos(){
  const termo=(document.getElementById("ebookSearchShortcuts")?.value||"").toLowerCase();
  const filtrados=ebookShortcuts.filter(item=>[item.numero,item.titulo,item.categoria,item.descricao].join(" ").toLowerCase().includes(termo));
  const el=document.getElementById("ebookShortcutsList");
  el.innerHTML=filtrados.length?filtrados.map(item=>`
    <button type="button" class="ebook-shortcut ${item.pagina_pdf===ebookCurrentPage?"active":""}" onclick="ebookOpenPdfFullscreen(${item.pagina_pdf})">
      <span class="ebook-num">${ebookEsc(item.numero||"•")}</span>
      <span>${ebookEsc(item.titulo)}<small>${ebookEsc([item.categoria,item.descricao].filter(Boolean).join(" · "))} · Página ${item.pagina_pdf}</small></span>
    </button>`).join(""):'<div class="ebook-empty">Nenhum atalho encontrado.</div>';
}
function ebookFilterShortcuts(){ebookRenderAtalhos();}

let ebookFullscreenRendered=new Set();
let ebookFullscreenPageEls=[];
let ebookFullscreenLoading=new Set();
let ebookFullscreenSession=0;
let ebookFullscreenCurrentTarget=1;

function ebookOpenPdfFullscreen(numeroPagina){
  if(!ebookCurrentPdf)return;
  const overlay=document.getElementById("ebookPdfFullscreen");
  const holder=document.getElementById("ebookFullscreenPages");
  document.getElementById("ebookFullscreenTitle").textContent=ebookCurrentMaterial?.titulo||"PDF";
  const sessao=++ebookFullscreenSession;
  holder.onscroll=null; holder.scrollTop=0; holder.innerHTML="";
  ebookFullscreenRendered.clear(); ebookFullscreenLoading.clear(); ebookFullscreenPageEls=[];
  ebookFullscreenCurrentTarget=Math.max(1,Math.min(ebookCurrentPdf.numPages,Number(numeroPagina)||1));
  for(let n=1;n<=ebookCurrentPdf.numPages;n++){
    const el=document.createElement("div");
    el.className="pdf-page loading"; el.dataset.page=String(n); el.textContent="Página "+n;
    holder.appendChild(el); ebookFullscreenPageEls.push(el);
  }
  overlay.classList.remove("hidden");
  document.body.style.overflow="hidden";
  ebookPrepareAndRenderPage(ebookFullscreenCurrentTarget).then(()=>{
    if(sessao!==ebookFullscreenSession||overlay.classList.contains("hidden"))return;
    const alvo=ebookFullscreenPageEls[ebookFullscreenCurrentTarget-1];
    if(alvo){
      // Aguarda o layout do canvas terminar antes de posicionar a página pedida.
      requestAnimationFrame(()=>{
        if(sessao!==ebookFullscreenSession||overlay.classList.contains("hidden"))return;
        const hr=holder.getBoundingClientRect(),tr=alvo.getBoundingClientRect();
        holder.scrollTop += tr.top-hr.top;
        requestAnimationFrame(()=>{
          if(sessao!==ebookFullscreenSession)return;
          const hr2=holder.getBoundingClientRect(),tr2=alvo.getBoundingClientRect();
          if(Math.abs(tr2.top-hr2.top)>3)holder.scrollTop += tr2.top-hr2.top;
        });
      });
    }
    ebookUpdateFullscreenPageLabel(ebookFullscreenCurrentTarget);
    ebookQueueNearbyPages();
  });
  holder.onscroll=()=>{
    const hr=holder.getBoundingClientRect();
    let maisProxima=ebookFullscreenCurrentTarget,menor=Infinity;
    ebookFullscreenPageEls.forEach((el,i)=>{
      const distancia=Math.abs(el.getBoundingClientRect().top-hr.top);
      if(distancia<menor){menor=distancia;maisProxima=i+1;}
    });
    ebookFullscreenCurrentTarget=maisProxima;
    ebookUpdateFullscreenPageLabel(maisProxima);
    ebookQueueNearbyPages();
  };
}
async function ebookPrepareAndRenderPage(n){
  const el=ebookFullscreenPageEls[n-1];
  if(!el||!ebookCurrentPdf||ebookFullscreenRendered.has(n)||ebookFullscreenLoading.has(n))return;
  const sessao=ebookFullscreenSession;
  ebookFullscreenLoading.add(n);
  try{
    const page=await ebookCurrentPdf.getPage(n);
    if(sessao!==ebookFullscreenSession||document.getElementById("ebookPdfFullscreen").classList.contains("hidden")){page.cleanup();return;}
    const holder=document.getElementById("ebookFullscreenPages");
    const largura=Math.max(240,holder.clientWidth-16);
    const base=page.getViewport({scale:1});
    const escala=largura/base.width;
    const viewport=page.getViewport({scale:escala});
    const pixelRatio=Math.min(window.devicePixelRatio||1,3);
    const renderViewport=page.getViewport({scale:escala*pixelRatio});
    el.style.aspectRatio="auto"; el.style.height=Math.ceil(viewport.height)+"px"; el.style.minHeight=Math.ceil(viewport.height)+"px";
    el.textContent=""; el.classList.remove("loading");
    const canvas=document.createElement("canvas");
    const ctx=canvas.getContext("2d",{alpha:false});
    canvas.width=Math.ceil(renderViewport.width); canvas.height=Math.ceil(renderViewport.height);
    canvas.style.width=viewport.width+"px"; canvas.style.maxWidth="100%"; canvas.style.height="auto";
    el.appendChild(canvas);
    await page.render({canvasContext:ctx,viewport:renderViewport}).promise;
    page.cleanup();
    if(sessao===ebookFullscreenSession)ebookFullscreenRendered.add(n);
  }catch(error){
    el.classList.remove("loading"); el.textContent="Falha ao carregar página "+n+". Toque para tentar novamente.";
    el.onclick=()=>{el.onclick=null;el.textContent="Carregando...";ebookPrepareAndRenderPage(n);};
    console.error("Falha na renderização PDF, página "+n,error);
  }finally{ebookFullscreenLoading.delete(n);}
}
function ebookQueueNearbyPages(){
  if(!ebookCurrentPdf)return;
  const centro=ebookFullscreenCurrentTarget;
  [centro,centro-1,centro+1,centro+2,centro-2].forEach(n=>{
    if(n>=1&&n<=ebookCurrentPdf.numPages&&!ebookFullscreenRendered.has(n))ebookPrepareAndRenderPage(n);
  });
}
function ebookClosePdfFullscreen(){
  ebookFullscreenSession++;
  const overlay=document.getElementById("ebookPdfFullscreen");
  const holder=document.getElementById("ebookFullscreenPages");
  if(holder){holder.onscroll=null;holder.scrollTop=0;holder.innerHTML="";}
  ebookFullscreenRendered.clear(); ebookFullscreenLoading.clear(); ebookFullscreenPageEls=[];
  ebookFullscreenCurrentTarget=1;
  overlay.classList.add("hidden");
  document.body.style.overflow="";
  document.getElementById("ebookFullscreenPageLabel").textContent="Página —";
}
function ebookUpdateFullscreenPageLabel(n){
  document.getElementById("ebookFullscreenPageLabel").textContent="Página "+n+" / "+(ebookCurrentPdf?.numPages||0);
}

