// Time to import everything...
import {
    AddFighter,
    DeleteFighterWithId,
    FetchAllTypes,
    FetchFighters,
    GetCachedFighters,
    GetFighterFromCacheById,
    GetStats,
    RecordBattleResult,
    UpdateFighter,
} from "./data/state.js";
import { ValidateFighterInput } from "./utils/helpers.js";
import { RunBattleSimulation } from "./utils/asyncSim.js";
import {
    AppendCombatLog,
    ClearCombatLog,
    FillFighterForm,
    GetFormInputValues,
    OpenFighterForm,
    CloseFighterForm,
    RenderArenaHp,
    RenderFighterDropdowns,
    RenderFighterList,
    RenderStats,
    RenderTypeOptions,
    ResetFighterForm,
    SetSyncStatus,
    ShowFormError,
    RenderAuthHeader,
    RenderAvatar,
    ToggleProfileCard,
} from "./ui/render.js";
import { FetchCurrentUser, GetAvatarUrl, Logout, UploadAvatar } from "./data/auth.js";

// To live doing all of this without a base to reference

// Local states handled by the app itself
let activeFilter = "All";
let selectedSideAId = null;
let selectedSideBId = null;
let isNextSelectSideA = true;
let isBattling = false;
let currentUserId = null;

// Interactive Control element (buttons to press :D )
const btnStartBattleEl = document.querySelector("#btn-start-battle-top");
const btnResetBattleEl = document.querySelector("#btn-reset-battle");
const btnClearLogEl = document.querySelector("#btn-clear-log");
const btnToggleFormEl = document.querySelector("#btn-toggle-form");
const btnCancelFormEl = document.querySelector("#btn-cancel-form");
const btnRefreshRosterEl = document.querySelector("#btn-refresh-roster");

const selectSideAEl = document.querySelector("#select-ally");
const selectSideBEl = document.querySelector("#select-enemy");
const filterSelectEl = document.querySelector("#filter-type");
const fighterFormEl = document.querySelector("#fighter-form");
const fighterFormWrapperEl = document.querySelector("#fighter-form-wrapper");

// Update selections to ensure existing characters are selected
const SyncSelectedSlots = (allFighters) => {
    const hasA = allFighters.some((f) => f.id === Number(selectedSideAId));
    const hasB = allFighters.some((f) => f.id === Number(selectedSideBId));

    if (!hasA) selectedSideAId = allFighters[0]?.id ?? null;
    if (!hasB) selectedSideBId = allFighters[1]?.id ?? allFighters[0]?.id ?? null;
};

// Refactored and broke up Refresh UIs
const RenderArenaAndDropdowns = () => {
    const allFighters = GetCachedFighters();
    SyncSelectedSlots(allFighters);
    RenderStats(GetStats());
    RenderFighterDropdowns(allFighters, selectedSideAId, selectedSideBId);

    const sideA = selectedSideAId ? GetFighterFromCacheById(selectedSideAId) : null;
    const sideB = selectedSideBId ? GetFighterFromCacheById(selectedSideBId) : null;
    RenderArenaHp(sideA, sideB);
};

// Pop up a warning for login (401) and ownership (403) problems
const AlertAuthError = (error) => {
    if (error.status !== 401 && error.status !== 403) return;
    alert(error.message);
    // A 401 means the session is no longer valid, so log out and refresh
    if (error.status === 401) {
        Logout();
        window.location.reload();
    }
};

const LoadAndRenderRoster = async () => {
    SetSyncStatus("Loading roster from server...", "secondary");
    try {
        // Maintain a full cache of fighters even when filter is not All
        if (activeFilter !== "All") {
            await FetchFighters("All");
        }
        const displayedFighters = await FetchFighters(activeFilter);

        RenderArenaAndDropdowns();
        RenderFighterList(displayedFighters, {
            onSelect: HandleSelectFromList,
            onEdit: HandleEditFighter,
            onDelete: HandleDeleteFighter,
            currentUserId
        });
        SetSyncStatus(`Synced (${displayedFighters.length} fighter(s) shown).`, "success");
    } catch (error) {
        SetSyncStatus(`Failed to sync: ${error.message}`, "danger");
        AppendCombatLog(`[ERROR] ${error.message}`, "system");
    }
};

// Select button handler for character selection (interchangeably filling Slot A and Slot B)
const HandleSelectFromList = (id) => {
    if (isBattling) return;
    const fighter = GetFighterFromCacheById(id);
    if (!fighter) return;

    if (isNextSelectSideA) {
        selectedSideAId = fighter.id;
        AppendCombatLog(`[SYSTEM] ${fighter.name} assigned to Slot 1.`, "system");
    } else {
        selectedSideBId = fighter.id;
        AppendCombatLog(`[SYSTEM] ${fighter.name} assigned to Slot 2.`, "system");
    }

    isNextSelectSideA = !isNextSelectSideA;
    RenderArenaAndDropdowns();
};

// Handle the beginning of edit interaction
const HandleEditFighter = (id) => {
    if (isBattling) return;
    const fighter = GetFighterFromCacheById(id);
    if (fighter) {
        FillFighterForm(fighter);
    }
};

// Handle character deletion
const HandleDeleteFighter = async (id) => {
    if (isBattling) return;
    SetSyncStatus("Deleting fighter...", "secondary");
    try {
        const fighter = GetFighterFromCacheById(id);
        await DeleteFighterWithId(id);
        if (fighter) {
            AppendCombatLog(`[SYSTEM] Removed ${fighter.name} from database.`, "system");
        }
        await LoadAndRenderRoster();
    } catch (error) {
        SetSyncStatus(`Delete failed: ${error.message}`, "danger");
        AlertAuthError(error);
    }
};

// Character Form Submit Handler (Add / Edit)
const HandleFormSubmit = async (event) => {
    event.preventDefault();
    if (isBattling) return;

    const { id, name, typeId, sp_atk, hp, atk } = GetFormInputValues();
    const { isValid, errorMessage } = ValidateFighterInput({
        name,
        typeId,
        sp_atk,
        hp,
        atk,
    });

    if (!isValid) {
        ShowFormError(errorMessage);
        return;
    }

    const cleanName = name.trim();
    SetSyncStatus("Saving to database...", "secondary");

    try {
        // Undefined/null id implies new characters
        if (id) {
            await UpdateFighter(id, { name: cleanName, typeId, sp_atk, hp, atk });
            AppendCombatLog(`[SYSTEM] Updated fighter: ${cleanName}.`, "system");
        } else {
            await AddFighter({ name: cleanName, hp, atk, sp_atk, typeId });
            AppendCombatLog(`[SYSTEM] Added new fighter: ${cleanName}.`, "system");
        }

        ResetFighterForm();
        CloseFighterForm();
        await LoadAndRenderRoster();
    } catch (error) {
        ShowFormError(error.message);
        SetSyncStatus(`Save failed: ${error.message}`, "danger");
        AlertAuthError(error);
    }
};

const HandleBattleReset = () => {
    if (isBattling) return;

    RenderArenaAndDropdowns();
}

// Start Battle Handler (Async)
const HandleStartBattle = async () => {
    if (isBattling) return;

    isBattling = true;
    btnStartBattleEl.disabled = true;
    btnResetBattleEl.disabled = true;

    try {
        const fighterA = GetFighterFromCacheById(selectedSideAId);
        const fighterB = GetFighterFromCacheById(selectedSideBId);

        const result = await RunBattleSimulation(fighterA, fighterB, {
            onLog: AppendCombatLog,
            onHpUpdate: RenderArenaHp,
        });

        if (result.isSuccess) {
            RecordBattleResult(result.isSideAWinner);
            RenderStats(GetStats());
        }
    } finally {
        isBattling = false;
        btnStartBattleEl.disabled = false;
        btnResetBattleEl.disabled = false;
    }
};

// Show who is logged in, or keep the Login / Register buttons
const RestoreSession = async () => {
    try {
        const user = await FetchCurrentUser();
        currentUserId = user?.id ?? null;
        RenderAuthHeader(user);
        RenderAvatar(GetAvatarUrl(user?.avatar));
    } catch (error) {
        AppendCombatLog(`[ERROR] ${error.message}`, "system");
    }
};

const HandleAvatarChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
        const user = await UploadAvatar(file);
        RenderAvatar(GetAvatarUrl(user.avatar));
        ToggleProfileCard(false);
    } catch (error) {
        if (error.status === 401) AlertAuthError(error);
        else alert(error.message);
    } finally {
        // Lets you pick the same file again
        event.target.value = "";
    }
};

// Attach all the event listeners
const InitApp = async () => {
    fighterFormEl.addEventListener("submit", HandleFormSubmit);

    btnToggleFormEl.addEventListener("click", () => {
        ResetFighterForm();
        OpenFighterForm();
    });

    btnCancelFormEl.addEventListener("click", () => {
        ResetFighterForm();
        CloseFighterForm();
    });

    selectSideAEl.addEventListener("change", (event) => {
        selectedSideAId = Number(event.target.value);
        RenderArenaAndDropdowns();
    });

    selectSideBEl.addEventListener("change", (event) => {
        selectedSideBId = Number(event.target.value);
        RenderArenaAndDropdowns();
    });

    filterSelectEl.addEventListener("change", async (event) => {
        activeFilter = event.target.value;
        await LoadAndRenderRoster();
    });

    // Start button listeners
    btnStartBattleEl.addEventListener("click", HandleStartBattle);
    btnResetBattleEl.addEventListener("click", HandleBattleReset);

    btnClearLogEl.addEventListener("click", () => {
        if (!isBattling) ClearCombatLog();
    });

    btnRefreshRosterEl.addEventListener("click", async () => {
        if (isBattling) return;
        try {
            const types = await FetchAllTypes();
            RenderTypeOptions(types);
            filterSelectEl.value = activeFilter;
            await LoadAndRenderRoster();
        } catch (error) {
            SetSyncStatus(`Refresh failed: ${error.message}`, "danger");
        }
    });
    
    ClearCombatLog();
    document.querySelector("#btn-logout").addEventListener("click", () => {
        Logout();
        window.location.reload();
    });

    document.querySelector("#btn-profile").addEventListener("click", () => ToggleProfileCard());
    document.querySelector("#input-avatar").addEventListener("change", HandleAvatarChange);
    // Clicking anywhere else closes the card
    document.addEventListener("click", (event) => {
        if (!event.target.closest("#auth-user")) ToggleProfileCard(false);
    });

    await RestoreSession();
    CloseFighterForm();

    try {
        SetSyncStatus("Connecting to server...", "secondary");
        const types = await FetchAllTypes();
        RenderTypeOptions(types);
        await LoadAndRenderRoster();
    } catch (error) {
        SetSyncStatus(`Server offline: ${error.message}`, "danger");
        AppendCombatLog("[ERROR] Cannot connect to backend. Make sure Express server is running.", "system");
    }
};

InitApp();
