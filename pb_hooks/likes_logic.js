// =================================================================
// HOOK ANTI-DOUBLON : empêche qu'un utilisateur like plusieurs fois
// =================================================================
$app.onModelBeforeCreate("likes").add((e) => {
    const like = e.model;
    const userId = like.get("user");       // l'utilisateur qui like
    const recipeId = like.get("recipe");   // la recette likée

    if (!userId || !recipeId) return;

    // Vérifie si un like existe déjà pour ce couple user/recipe
    const existingLike = $app.dao().db()
        .select("*")
        .from("likes")
        .where("user = {:userId} AND recipe = {:recipeId}", { userId, recipeId })
        .one();

    if (existingLike) {
        e.cancel = true;  // Empêche la création du doublon
        console.log(`[HOOK ANTI-DOUBLON] L'utilisateur ${userId} a déjà liké la recette ${recipeId}`);
    }
});

// =================================================================
// HOOK 1 — Création d'un like (incrémentation atomique)
// =================================================================
$app.onModelAfterCreate("likes").add((e) => {
    const like = e.model;
    const recipeId = like.get("recipe");

    if (!recipeId) return;

    try {
        $app.dao().db()
            .update("recipes")
            .set("likes_count = likes_count + 1")
            .where("id = {:id}", { id: recipeId })
            .execute();

        console.log(`[HOOK] +1 Like sur la recette ${recipeId}`);
    } catch (err) {
        console.error("Erreur incrémentation atomique :", err);
    }
});

// =================================================================
// HOOK 2 — Suppression d'un like (décrémentation atomique)
// =================================================================
$app.onModelAfterDelete("likes").add((e) => {
    const like = e.model;
    const recipeId = like.get("recipe");

    if (!recipeId) return;

    try {
        $app.dao().db()
            .update("recipes")
            .set("likes_count = MAX(likes_count - 1, 0)")
            .where("id = {:id}", { id: recipeId })
            .execute();

        console.log(`[HOOK] -1 Like sur la recette ${recipeId}`);
    } catch (err) {
        console.error("Erreur décrémentation atomique :", err);
    }
});

// =================================================================
// HOOK 3 — Mise à jour du classement du créateur
// =================================================================
$app.onModelAfterUpdate("recipes").add((e) => {
    const recipe = e.model;
    const creatorId = recipe.get("creator");

    if (!creatorId) return;

    // Optimisation : n’exécute que si likes_count a changé
    if (e.original && e.original.likes_count === recipe.get("likes_count")) {
        return;
    }

    try {
        // Calcule le total de likes reçus pour ce créateur
        const result = $app.dao().db()
            .select("SUM(likes_count) AS total")
            .from("recipes")
            .where("creator = {:id}", { id: creatorId })
            .one();

        const totalLikes = result.total || 0;

        // Met à jour le profil utilisateur
        const creator = $app.dao().findRecordById("users", creatorId);
        if (!creator) return;

        creator.set("likes_receives", totalLikes);
        $app.dao().save(creator);

        console.log(`[HOOK] Classement mis à jour → User ${creatorId} total likes: ${totalLikes}`);
    } catch (err) {
        console.error("Erreur update classement utilisateur :", err);
    }
});
