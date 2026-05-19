let currentValor = "";
let currentIndicador = "";
let editingActionId = null;
let allActions = [];

function openModal(cell) {
    editingActionId = null;
    document.getElementById("modal-title").innerText = "Registrar Nueva Acción";
    document.getElementById("btn-save").innerText = "Guardar Acción";

    currentValor = cell.dataset.valor;
    currentIndicador = cell.dataset.indicador;
    const clickedColaborador = cell.dataset.colaborador;

    // Set texts
    document.getElementById("modal-valor-txt").innerText = currentValor;
    document.getElementById("modal-indicador-txt").innerText = currentIndicador;

    // Reset checkboxes
    document.querySelectorAll("input[name='colaboradores']").forEach(cb => {
        cb.checked = false;
        if (cb.value === clickedColaborador) {
            cb.checked = true; // Pre-select the clicked cell's collaborator
        }
    });

    // Reset textarea and set default date to today (YYYY-MM-DD for input type="date")
    document.getElementById("description").value = "";
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    document.getElementById("action-date").value = `${yyyy}-${mm}-${dd}`;

    // Show modal
    const modal = document.getElementById("modal");
    modal.classList.add("show");
    
    // Focus textarea slightly after modal opens
    setTimeout(() => {
        document.getElementById("description").focus();
    }, 100);
}

function openEditModal(actionId) {
    const action = allActions.find(item => item.id === actionId);
    if (!action) return;

    editingActionId = actionId;
    currentValor = action.valor;
    currentIndicador = action.indicador;

    // Set modal title & button text
    document.getElementById("modal-title").innerText = "Editar Acción";
    document.getElementById("btn-save").innerText = "Actualizar Acción";

    // Set texts
    document.getElementById("modal-valor-txt").innerText = currentValor;
    document.getElementById("modal-indicador-txt").innerText = currentIndicador;

    // Set checkboxes
    const cols = action.colaboradores || (action.colaborador ? [action.colaborador] : []);
    document.querySelectorAll("input[name='colaboradores']").forEach(cb => {
        cb.checked = cols.includes(cb.value);
    });

    // Set date (convert from DD/MM/YYYY to YYYY-MM-DD)
    if (action.fecha) {
        const [day, month, year] = action.fecha.split("/");
        document.getElementById("action-date").value = `${year}-${month}-${day}`;
    }

    // Set description
    document.getElementById("description").value = action.descripcion || "";

    // Show modal
    const modal = document.getElementById("modal");
    modal.classList.add("show");
    
    // Focus textarea
    setTimeout(() => {
        document.getElementById("description").focus();
    }, 100);
}

function closeModal() {
    const modal = document.getElementById("modal");
    modal.classList.remove("show");
    
    // Reset state
    editingActionId = null;
    document.getElementById("modal-title").innerText = "Registrar Nueva Acción";
    document.getElementById("btn-save").innerText = "Guardar Acción";
}

async function saveAction() {
    const description = document.getElementById("description").value.trim();
    
    // Get all checked checkboxes
    const checkboxes = document.querySelectorAll("input[name='colaboradores']:checked");
    const colaboradores = Array.from(checkboxes).map(cb => cb.value);

    if (colaboradores.length === 0) {
        alert("Por favor, selecciona al menos un colaborador.");
        return;
    }

    if (!description) {
        alert("Por favor, ingresa una descripción.");
        return;
    }

    const btn = document.getElementById("btn-save");
    btn.disabled = true;
    btn.innerText = editingActionId ? "Actualizando..." : "Guardando...";

    const rawDate = document.getElementById("action-date").value;
    if (!rawDate) {
        alert("Por favor, selecciona una fecha.");
        return;
    }
    
    // Convert YYYY-MM-DD to DD/MM/YYYY for storage/display
    const [year, month, day] = rawDate.split("-");
    const formattedDate = `${day}/${month}/${year}`;

    const payload = {
        colaboradores: colaboradores,
        valor: currentValor,
        indicador: currentIndicador,
        descripcion: description,
        fecha: formattedDate
    };

    if (editingActionId) {
        payload.id = editingActionId;
    }

    const url = editingActionId ? "/edit_action" : "/add_action";

    try {
        await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });
        
        closeModal();
        await loadData();
    } catch (error) {
        console.error("Error saving action:", error);
        alert(editingActionId ? "Ocurrió un error al actualizar la acción." : "Ocurrió un error al guardar la acción.");
    } finally {
        btn.disabled = false;
        btn.innerText = editingActionId ? "Actualizar Acción" : "Guardar Acción";
    }
}

async function loadData() {
    try {
        const response = await fetch("/get_data");
        const data = await response.json();
        allActions = data;

        // Clear all cell contents
        document.querySelectorAll(".cell-content").forEach(cell => {
            cell.innerHTML = "";
            cell.parentElement.classList.remove("has-action");
        });

        let legendHTML = "";

        data.forEach(item => {
            // Find cells that match the action
            const cells = document.querySelectorAll(".action-cell");
            
            // To handle old data format where it was just "colaborador" (string)
            const cols = item.colaboradores || (item.colaborador ? [item.colaborador] : []);

            cells.forEach(cell => {
                if (
                    cell.dataset.valor === item.valor &&
                    cell.dataset.indicador === item.indicador &&
                    cols.includes(cell.dataset.colaborador)
                ) {
                    const contentDiv = cell.querySelector('.cell-content');
                    // Add badge
                    contentDiv.innerHTML += `<span class="badge" title="${item.descripcion}">(${item.id})</span>`;
                    cell.classList.add("has-action");
                }
            });

            // Format legend item
            legendHTML += `
                <tr>
                    <td style="text-align: center; font-weight: bold; color: var(--primary);">(${item.id})</td>
                    <td style="font-size: 0.85rem; color: var(--text-muted);">${item.fecha}</td>
                    <td>${item.descripcion}</td>
                    <td style="text-align: center;">
                        <button class="btn-edit" onclick="openEditModal(${item.id})">✏️ Editar</button>
                    </td>
                </tr>
            `;
        });

        const tbody = document.getElementById("legend-tbody");
        if (tbody) {
            tbody.innerHTML = legendHTML || "<tr><td colspan='4' class='no-data' style='text-align: center; padding: 1rem;'>No hay acciones registradas aún.</td></tr>";
        }
    } catch (error) {
        console.error("Error loading data:", error);
    }
}

// Close modal when clicking outside of it
window.onclick = function(event) {
    const modal = document.getElementById("modal");
    if (event.target === modal) {
        closeModal();
    }
}

// Load data on start
document.addEventListener("DOMContentLoaded", loadData);