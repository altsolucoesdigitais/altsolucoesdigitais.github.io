// Aguarda o DOM (a página) ser totalmente carregado
document.addEventListener('DOMContentLoaded', () => {

    // Seleciona os elementos principais da página
    const formSection = document.getElementById('form-section');
    const listSection = document.getElementById('list-section');
    const showFormBtn = document.getElementById('show-form-btn');
    const showListBtn = document.getElementById('show-list-btn');

    const guestForm = document.getElementById('guest-form');
    const guestIdInput = document.getElementById('guest-id');
    const guestNameInput = document.getElementById('guest-name');
    const guestPhoneInput = document.getElementById('guest-phone');
    const guestAgeGroupInput = document.getElementById('guest-age-group');
    const guestHostInput = document.getElementById('guest-host');
    const saveButton = document.getElementById('save-button');
    
    const guestListBody = document.getElementById('guest-list-body');
    const generatePdfBtn = document.getElementById('generate-pdf-btn');

    // Carrega convidados do localStorage ou inicializa um array vazio
    let guests = JSON.parse(localStorage.getItem('guests')) || [];
    let editingId = null; // Controla se estamos editando um convidado

    // --- NAVEGAÇÃO ENTRE ABAS ---
    function showForm() {
        formSection.classList.remove('hidden');
        listSection.classList.add('hidden');
        showFormBtn.classList.add('active');
        showListBtn.classList.remove('active');
    }

    function showList() {
        formSection.classList.add('hidden');
        listSection.classList.remove('hidden');
        showFormBtn.classList.remove('active');
        showListBtn.classList.add('active');
        renderGuestList(); // Atualiza a lista sempre que mudamos para ela
    }

    showFormBtn.addEventListener('click', () => {
        resetForm(); // Limpa o formulário se voltarmos para ele
        showForm();
    });
    showListBtn.addEventListener('click', showList);

    // --- FUNÇÕES DO FORMULÁRIO ---
    guestForm.addEventListener('submit', (e) => {
        e.preventDefault(); // Impede o recarregamento da página

        const guestData = {
            id: editingId || Date.now(), // Usa o ID existente ou cria um novo
            name: guestNameInput.value,
            phone: guestPhoneInput.value,
            ageGroup: guestAgeGroupInput.value,
            host: guestHostInput.value,
        };

        if (editingId) {
            // Se está editando, atualiza o convidado existente
            guests = guests.map(guest => guest.id === editingId ? guestData : guest);
        } else {
            // Se é novo, adiciona ao array
            guests.push(guestData);
        }

        saveToLocalStorage();
        resetForm();
        showList(); // Muda para a lista após salvar
    });

    function resetForm() {
        guestForm.reset();
        guestIdInput.value = '';
        editingId = null;
        saveButton.textContent = 'Adicionar Convidado';
    }

    // --- FUNÇÕES DA LISTA ---
    function renderGuestList() {
        guestListBody.innerHTML = ''; // Limpa a lista atual

        if (guests.length === 0) {
            guestListBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Nenhum convidado cadastrado.</td></tr>';
            return;
        }

        guests.forEach(guest => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${guest.name}</td>
                <td>${guest.phone}</td>
                <td>${guest.ageGroup}</td>
                <td>${guest.host}</td>
                <td>
                    <button class="btn-action btn-edit" data-id="${guest.id}">Editar</button>
                    <button class="btn-action btn-delete" data-id="${guest.id}">Excluir</button>
                </td>
            `;
            guestListBody.appendChild(tr);
        });
    }

    // Delegação de eventos para botões de editar/excluir
    guestListBody.addEventListener('click', (e) => {
        const target = e.target;
        const id = parseInt(target.getAttribute('data-id'));

        if (target.classList.contains('btn-edit')) {
            handleEdit(id);
        } else if (target.classList.contains('btn-delete')) {
            handleDelete(id);
        }
    });

    function handleEdit(id) {
        const guestToEdit = guests.find(guest => guest.id === id);
        if (!guestToEdit) return;

        // Preenche o formulário com os dados do convidado
        guestIdInput.value = guestToEdit.id;
        guestNameInput.value = guestToEdit.name;
        guestPhoneInput.value = guestToEdit.phone;
        guestAgeGroupInput.value = guestToEdit.ageGroup;
        guestHostInput.value = guestToEdit.host;

        editingId = id; // Define o ID de edição
        saveButton.textContent = 'Atualizar Convidado'; // Muda o texto do botão

        showForm(); // Muda para a aba do formulário
    }

    function handleDelete(id) {
        if (!confirm('Tem certeza que deseja excluir este convidado?')) {
            return;
        }

        guests = guests.filter(guest => guest.id !== id);
        saveToLocalStorage();
        renderGuestList();
    }

    function saveToLocalStorage() {
        localStorage.setItem('guests', JSON.stringify(guests));
    }

    // --- FUNÇÃO DE GERAR PDF ---
    generatePdfBtn.addEventListener('click', () => {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        const docTitle = 'Lista de Convidados - Trombetas & Festas 2025';

        doc.setFontSize(18);
        doc.text(docTitle, 14, 22);
        doc.setFontSize(11);
        doc.text(`Evento da Igreja Cristã Maranata`, 14, 30);

        // Define as colunas e os dados da tabela
        const head = [['Nome', 'Telefone', 'Faixa Etária', 'Anfitrião']];
        const body = guests.map(g => [g.name, g.phone, g.ageGroup, g.host]);

        // Usa a biblioteca autoTable para criar a tabela no PDF
        doc.autoTable({
            startY: 40,
            head: head,
            body: body,
            theme: 'striped',
            headStyles: {
                fillColor: [12, 16, 31], // Cor azul escura do cabeçalho
                textColor: [224, 194, 124] // Cor dourada do texto
            }
        });

        doc.save('lista_convidados_trombetas_e_festas_2025.pdf');
    });

    // --- INICIALIZAÇÃO ---
    renderGuestList(); // Renderiza a lista ao carregar a página
});