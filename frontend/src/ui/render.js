import { FormatFighterOptionText, GetElementBadgeClass } from "../utils/helpers.js";

// Select all the DOM element needed
const statWinEl = document.querySelector("#stat-win");
const statLoseEl = document.querySelector("#stat-lose");
const statBattleEl = document.querySelector("#stat-battles")

const arenaSideANameEl = document.querySelector("#arena-ally-name");
const arenaSideAHpEl = document.querySelector("#arena-ally-hp");
const arenaSideABarEl = document.querySelector("#arena-ally-bar");

const arenaSideBNameEl = document.querySelector("#arena-enemy-name");
const arenaSideBHpEl = document.querySelector("#arena-enemy-hp");
const arenaSideBBarEl = document.querySelector("#arena-enemy-bar");

const combatLogEl = document.querySelector("#combat-log");
const selectSideAEl = document.querySelector("#select-ally");
const selectSideBEl = document.querySelector("#select-enemy");

const fighterFormWrapperEl = document.querySelector("#fighter-form-wrapper");
const fighterFormEl = document.querySelector("#fighter-form");
const fighterIdInputEl = document.querySelector("#fighter-id");
const nameInputEl = document.querySelector("#input-name");
const typeInputEl = document.querySelector("#input-faction");
const spAtkInputEl = document.querySelector("#input-element");
const hpInputEl = document.querySelector("#input-hp");
const atkInputEl = document.querySelector("#input-atk");
const formErrorEl = document.querySelector("#form-error");

const fighterListEl = document.querySelector("#fighter-list");
const filterSelectEl = document.querySelector("#filter-type");
const syncStatusEl = document.querySelector("#sync-status");

// Badge map for the different variants, (for now) (TODO: Integrate this into type database)
const badgeClassMap = {
    Ally: "text-bg-primary",
    Enemy: "text-bg-dark",
    Boss: "text-bg-danger",
    Mercenary: "text-bg-info",
};

// Render the win/loss statistics on the header
export const RenderStats = ({ wins, losses }) => {
    statWinEl.textContent = `Wins: ${wins}`;
    statLoseEl.textContent = `Losses: ${losses}`;
    statBattleEl.textContent = `Battle(s): ${wins+losses}`;
};

// Render the type selection dropdown
export const RenderTypeOptions = (types) => {
    typeInputEl.replaceChildren();
    filterSelectEl.replaceChildren();

    const allOptionEl = document.createElement("option");
    allOptionEl.value = "All";
    allOptionEl.textContent = "All Types";
    filterSelectEl.appendChild(allOptionEl);

    types.forEach(({ id, name }) => {
        const formOptEl = document.createElement("option");
        formOptEl.value = String(id);
        formOptEl.textContent = name;
        typeInputEl.appendChild(formOptEl);

        const filterOptEl = document.createElement("option");
        filterOptEl.value = name;
        filterOptEl.textContent = name;
        filterSelectEl.appendChild(filterOptEl);
    });
};

// Render dynamic character list in the right panel
export const RenderFighterList = (fighters, { onSelect, onEdit, onDelete, currentUserId }) => {
    // Clear the list to renew and repopulate
    fighterListEl.replaceChildren();

    if (fighters.length === 0) {
        const emptyEl = document.createElement("p");
        emptyEl.className = "text-muted text-center my-3 small";
        emptyEl.textContent = "No fighters found for this filter.";
        fighterListEl.appendChild(emptyEl);
        return;
    }

    // Create each character listed
    fighters.forEach((fighter) => {
        const { id, name, type, sp_atk, hp, atk, userId } = fighter;

        // Card body for the character info
        const cardEl = document.createElement("div");
        cardEl.className = "card fighter-card border";

        const bodyEl = document.createElement("div");
        bodyEl.className =
            "card-body py-2 px-3 d-flex flex-wrap justify-content-between align-items-center gap-2";

        // Character Info all wrapped by this div
        const infoWrapperEl = document.createElement("div");

        const titleEl = document.createElement("div");
        titleEl.className = "fw-semibold";
        titleEl.textContent = `${name} `;

        // Character type/alignment
        const typeBadgeEl = document.createElement("span");
        typeBadgeEl.className =
            type === "Ally" ? "badge text-bg-primary ms-1" : "badge text-bg-dark ms-1";
        typeBadgeEl.textContent = type;

        // Character elemental advantage
        const spBadgeEl = document.createElement("span");
        spBadgeEl.className = `badge ${GetElementBadgeClass(sp_atk)} ms-1`;
        spBadgeEl.textContent = sp_atk

        // Owner badge (raw user id)
        const ownerBadgeEl = document.createElement("span");
        ownerBadgeEl.className = "badge text-bg-light border ms-1";
        ownerBadgeEl.textContent = `Owner: #${userId}`;

        // Character alignment type
        const typeName = type?.name ?? "Unknown";
        typeBadgeEl.className = `badge ${badgeClassMap[typeName] ?? "text-bg-secondary"} ms-1`;
        typeBadgeEl.textContent = typeName;

        // Combined name, alignmment, and elemental rightward (inline)
        titleEl.append(typeBadgeEl, spBadgeEl, ownerBadgeEl);

        const statsEl = document.createElement("small");
        statsEl.className = "text-muted";
        statsEl.textContent = `HP: ${hp} | ATK: ${atk}`;

        // Combined the titles with stats appended downward (because div is block (takes up the whole line))
        infoWrapperEl.append(titleEl, statsEl);

        // Action group for buttons to act on the character
        const actionGroupEl = document.createElement("div");
        actionGroupEl.className = "d-flex gap-1";

        const selectBtnEl = document.createElement("button");
        selectBtnEl.type = "button";
        selectBtnEl.className = "btn btn-outline-primary btn-sm";
        selectBtnEl.textContent = "Select";
        selectBtnEl.addEventListener("click", () => onSelect(id));

        const editBtnEl = document.createElement("button");
        editBtnEl.type = "button";
        editBtnEl.className = "btn btn-outline-warning btn-sm";
        editBtnEl.textContent = "Edit";
        editBtnEl.addEventListener("click", () => onEdit(id));

        const deleteBtnEl = document.createElement("button");
        deleteBtnEl.type = "button";
        deleteBtnEl.className = "btn btn-outline-danger btn-sm";
        deleteBtnEl.textContent = "Delete";
        deleteBtnEl.addEventListener("click", () => onDelete(id));

        // Don't include edit and delete for non owners
        actionGroupEl.append(selectBtnEl);
        if (userId === currentUserId) {
            actionGroupEl.append(editBtnEl, deleteBtnEl);
        }

        bodyEl.append(infoWrapperEl, actionGroupEl);
        cardEl.appendChild(bodyEl);
        fighterListEl.appendChild(cardEl);
    });
};

// Fill in both battleground select with characters
export const RenderFighterDropdowns = (allFighters, selectedAId, selectedBId) => {
    // Temporary function to fill one selectibles
    const populateSelect = (selectEl, selectedId) => {
        selectEl.replaceChildren();

        if (allFighters.length === 0) {
            const emptyOptEl = document.createElement("option");
            emptyOptEl.value = "";
            emptyOptEl.textContent = "No fighters available";
            selectEl.appendChild(emptyOptEl);
            return;
        }

        allFighters.forEach((fighter) => {
            const optEl = document.createElement("option");
            optEl.value = String(fighter.id);
            optEl.textContent = FormatFighterOptionText(fighter);
            if (Number(selectedId) === fighter.id) {
                optEl.selected = true;
            }
            selectEl.appendChild(optEl);
        });
    };

    populateSelect(selectSideAEl, selectedAId);
    populateSelect(selectSideBEl, selectedBId);
};

// Renew the HP & Progress Bar displays in the Battle Console
export const RenderArenaHp = (sideA, sideB) => {
    // Temporary function to be able to easily modify (render) both side
    const updateSide = (side, nameEl, hpEl, barEl) => {
        if (!side) {
            nameEl.textContent = "-";
            hpEl.textContent = "0 / 0 HP";
            barEl.style.width = "0%";
            return;
        }
        const current = side.currentHp ?? side.hp;
        const max = side.maxHp ?? side.hp;
        const percent = max > 0 ? Math.max(0, Math.round((current / max) * 100)) : 0;

        nameEl.textContent = `${side.name} (${side.type?.name ?? "Unknown"} - ${side.sp_atk})`;
        hpEl.textContent = `${current} / ${max} HP`;
        barEl.style.width = `${percent}%`;
    };

    updateSide(sideA, arenaSideANameEl, arenaSideAHpEl, arenaSideABarEl);
    updateSide(sideB, arenaSideBNameEl, arenaSideBHpEl, arenaSideBBarEl);
};

// Add a new combat log into the main console
export const AppendCombatLog = (message, logType = "system") => {
    const lineEl = document.createElement("div");
    lineEl.className = `console-line ${logType}`;
    lineEl.textContent = message;
    combatLogEl.appendChild(lineEl);
    combatLogEl.scrollTop = combatLogEl.scrollHeight;
};

// Clean the log
export const ClearCombatLog = () => {
    combatLogEl.replaceChildren();
    AppendCombatLog('[SYSTEM] Combat log cleared. Ready for battle.', "system");
};

// Character editing form
export const OpenFighterForm = () => {
    fighterFormWrapperEl.classList.remove("d-none");
    fighterFormWrapperEl.open = true;
};

export const CloseFighterForm = () => {
    fighterFormWrapperEl.classList.add("d-none");
    fighterFormWrapperEl.open = false;
}

export const FillFighterForm = (fighter) => {
    fighterIdInputEl.value = String(fighter.id);
    nameInputEl.value = fighter.name;
    typeInputEl.value = String(fighter.typeId);
    spAtkInputEl.value = fighter.sp_atk;
    hpInputEl.value = String(fighter.hp);
    atkInputEl.value = String(fighter.atk);
    ShowFormError("");
    OpenFighterForm();
};

export const ResetFighterForm = () => {
    fighterFormEl.reset();
    fighterIdInputEl.value = "";
    ShowFormError("");
};

export const ShowFormError = (message) => {
    if (!message) {
        formErrorEl.textContent = "";
        formErrorEl.classList.add("d-none");
        return;
    }
    formErrorEl.textContent = message;
    formErrorEl.classList.remove("d-none");
};

// Claim the input values
export const GetFormInputValues = () => ({
    id: fighterIdInputEl.value,
    name: nameInputEl.value,
    typeId: typeInputEl.value,
    sp_atk: spAtkInputEl.value,
    hp: hpInputEl.value,
    atk: atkInputEl.value,
});

// Show the status during roster syncing
export const SetSyncStatus = (message, statusType = "muted") => {
    syncStatusEl.textContent = message;
    syncStatusEl.className = `small text-${statusType}`;
};

// Switch the header between guest buttons and the logged-in label
export const RenderAuthHeader = (user) => {
    const labelEl = document.querySelector("#auth-user-label");
    labelEl.textContent = user ? `${user.email} (${user.id})` : "";
    document.querySelector("#auth-guest").classList.toggle("d-none", Boolean(user));
    document.querySelector("#auth-user").classList.toggle("d-none", !user);
    document.querySelector("#btn-toggle-form").classList.toggle("d-none", !user);
};

export const RenderAvatar = (url) => {
    document.querySelector("#auth-avatar").src = url;
};

// No argument = flip the card; true or false = force open or closed
export const ToggleProfileCard = (isOpen) => {
    const cardEl = document.querySelector("#profile-card");
    const show = isOpen ?? cardEl.classList.contains("d-none");
    cardEl.classList.toggle("d-none", !show);
    document.querySelector("#btn-profile").setAttribute("aria-expanded", String(show));
};