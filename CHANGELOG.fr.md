# Historique des modifications

## 0.8.7

La version 0.8.7 regroupe les améliorations du tableau de bord, de la fenêtre transparente et des sources navigateur OBS. Les paramètres OBS incluent la surimpression complète. 191 actions disposent de traductions recherchables dans trois langues. Les avertissements peuvent afficher les tuiles masquées pendant cinq secondes. Le processus auxiliaire de raccourcis est réversible avec SCDDB_HOTKEY_MODE=legacy. SDK 5.0.5 utilisé. Utiliser le mode fenêtré sans bordure et le même niveau de privilèges. La fiabilité des raccourcis dans Star Citizen reste à vérifier en pratique.

## 0.8.7-002

Traduction des actions, information dans le menu des tuiles, paramètres OBS regroupés, processus auxiliaire de raccourcis réversible et affichage des avertissements pendant cinq secondes.

## 0.8.7-001 · SDK 5.0.5 et superposition complète dans OBS

Dans 05 / Tableau de bord, copiez le lien fixe de la source navigateur transparente de toute la superposition. Ajoutez-la dans OBS à la résolution de votre scène, par exemple 1920 × 1080. Les tuiles, positions, tailles, couleurs, transparence, historiques et alertes sont actualisés en direct. La source ne comporte aucune poignée de modification et ne déclenche aucune action de jeu. Sa visibilité est indépendante ; elle peut suivre le raccourci d’une fenêtre de superposition ouverte. Elle suit par défaut l’onglet actif, avec la possibilité de choisir un tableau de bord fixe. Les chemins et métadonnées utilisent désormais le SDK 5.0.5. Le schéma télémétrique reste inchangé.


## 0.8.6-010

Les limites de valeurs ne s’appliquent qu’à la superposition séparée. Une alerte plein écran optionnelle resserre un cadre rouge des bords de la superposition vers la tuile concernée en une seconde. L’impulsion locale reste le réglage par défaut.


## 0.8.6-009 · Révision de l’affichage et de la stabilité

Conversion numérique et décimales harmonisées. Les historiques longs conservent leurs données et indiquent les interruptions. Les actions restent désactivées pendant une requête. Dialogues, grille et choix des états améliorés. Ressources libérées à la fermeture de page et réduction des calculs et lectures répétés. Le filtrage réservé à la superposition et l’alerte plein écran restent prévus pour 0.8.6-010.


## 0.8.6-008-Test

Sélection automatique des onglets selon le déplacement, le rôle et le mode opérateur. Quatre distances en pixels indiquent les marges pendant le déplacement. Une brève perte de focus ne coupe plus la modification. Ouverture du navigateur, choix du thème et titres traduits corrigés.

[Deutsch](CHANGELOG.md) · [English](CHANGELOG.en.md) · [Français](CHANGELOG.fr.md)

## À venir

### Versions intermédiaires 0.8.6-001 à 0.8.6-007

Sections manquantes ajoutées à partir de Aufgaben.md et README.md. 0.8.6-001 couvre la restauration, annuler/rétablir, les avis de chargement et l’âge des données. 0.8.6 décrit l’affichage des tuiles, les outils du tableau de bord, les sources OBS et l’enregistrement local. 0.8.6-002 couvre les commandes et l’apparence de la superposition. 0.8.6-003 décrit le tableau de bord intégré à la fenêtre principale et les nouveaux affichages de tuiles. 0.8.6-004 à 0.8.6-007 couvrent la grille, la barre d’outils, les actions et options de superposition, le suivi du projet et les corrections des dialogues, alertes et déplacements.


### 0.8.6-003 · local

Le tableau de bord s’ouvre dans la fenêtre principale SCDDB ; les vues navigateur restent possibles. Réglage/fermeture du tableau de bord uniquement en mode natif. La fermeture de la superposition utilise une commande séparée. Trois formes liées à la palette (anneau, double anneau, octogone radial), valeur centrale optionnelle et progression bidirectionnelle. Filtres favoris/récents supprimés. Fond transparent ; grille et tuiles masquées visibles uniquement en mode modifiable. Logos : logo_scddb.png en tête, logo_projekt1492.png de 64 × 64 px près du lien projet. Tests non exécutés ; aucune publication.


### 0.8.6-002 · local

Déplacement des sources actives dans `Quellcode/` ; chemin SDK, déploiement actuel et accès à la sauvegarde actualisés. Aucune modification de version ni publication.

Le dialogue Régler la superposition applique immédiatement plein écran, premier plan, clics et verrouillage uniquement à la superposition. Cadres, couleurs et transparence des tuiles d’action sont aussi actualisés. Menus limités à ajout de tuile, grille, réglage/fermeture et onglets. Statistiques et âge masqués. Un avis rouge permet de saisir la phrase secrète pour la session. Nouveau logo Projekt 1492 de 180 × 180 px. Tests applicatifs et du bureau non exécutés.


### 0.8.6-001 · local

- Les sauvegardes restaurent l’onglet d’origine ou créent un onglet avec confirmation ; identifiants OBS et états actuels préservés, données verrouillées protégées. Annuler/rétablir ne change que les tuiles/géométries concernées. Avis de chargement temporaires, sauvegarde nommée en cas de fichier invalide. Âge basé sur la réception locale (1–2 secondes), graphiques conservés. Tolérance tactile, suppression du clic, groupes OBS stables, valeurs multiples traduites et mesures de débit glissantes corrigés. Les liens OBS survivent à la suppression de tuile.


### 0.8.6 · local

Le menu contextuel d’une tuile propose **Paramètres → Affichage et alertes** : texte compact, cadran, demi-cercle, barre verticale, courbe miniature et valeurs multiples. Le titre et la valeur ont des échelles indépendantes. Historique de 10 à 600 secondes ; seuils avec hystérésis et délai. Chaque tuile peut afficher l’âge des données et les valeurs manquantes.

La barre du tableau de bord propose des modèles Mining, Salvage et Combat utilisant les champs existants, l’import/export d’onglets, les sauvegardes de disposition et annuler/rétablir. Sélection multiple par bouton ou Maj-clic : alignement, distribution et déplacement collectif par pas de grille. Les chevauchements sont refusés intégralement. Le mode tablette agrandit les poignées ; un appui long ouvre le menu.

Favoris et éléments récents dans l’éditeur ; disponibilité des actions indiquée. Les tuiles OBS proposent recherche, groupes et tri par nom ou date de création. Les sources navigateur OBS restent une aide pratique pour les streamers et utilisent les mêmes affichages.

**Démarrer/Arrêter l’enregistrement** sauvegarde votre télémétrie localement en JSON. **Charger un enregistrement** le rejoue dans le tableau de bord ; les actions du jeu sont désactivées pendant la lecture. Débit et âge de la dernière trame sont affichés. Aucun envoi de l’enregistrement.

Limites : 20 étapes géométriques/tuiles par onglet jusqu’au redémarrage du service, 20 sauvegardes locales persistantes. Au plus deux échantillons par seconde ; arrêt automatique à 7 200 trames ou environ 20 Mio. Les modèles n’inventent aucun champ SDK. Alertes visuelles. Les essais en jeu, OBS prolongé et tablette réelle restent à faire.



### 0.8.5.7-005 · local

- La suppression OBS demande confirmation. La superposition reprend le thème et la langue sans sélecteur. Les verrouillages des onglets sont indépendants. Option multi-fenêtres supprimée ; un tableau de bord et une superposition restent disponibles.
- Tests not run / nicht ausgeführt / non exécutés. Keine Veröffentlichung.


### 0.8.5.7-004 · local

- Les aperçus OBS partagent un flux au lieu d’occuper une connexion par iframe. Les boutons sont reliés avant le chargement. À la fermeture, la vue web est masquée et arrêtée avant le service.
- Tests not run / nicht ausgeführt / non exécutés. Keine Veröffentlichung.


### 0.8.5.7-003 · local

- Boutons OBS et navigation WebView2 corrigés ; reconnexion/arrêt, réponses de mise à jour, séquences et capacité de grille sécurisés. Cache/optimisation des QR, signatures, roue chromatique et libellés ; aide démo, sauvegarde automatique, phrase secrète et actions améliorée.
- Tests: non exécutés / not run / nicht ausgeführt. GitHub: keine Veröffentlichung.


### 0.8.5.7-002 · local

- Trois fenêtres distinctes : SCDDB avec les tuiles OBS, tableau de bord et superposition. Les fenêtres sont réutilisées. Feuille de style OBS disponible ; modification par lien direct et suppression avec le SettingsClient authentifié et une seule nouvelle tentative après 403. Compilation locale, sans tests ni publication.

### 0.8.5.7 · local

- Le tableau de bord OBS s’appelle désormais Tuiles OBS. Les commandes Retour et Ouvrir le tableau de bord utilisent des liens directs ; l’ancienne route reste disponible comme alias.
- Le mode superposition et la fermeture sont également visibles dans le tableau de bord ordinaire. Les fenêtres superposées démarrent en mode édition avec le menu visible.
- Les options de fenêtre comprennent maintenant un interrupteur pour les points de grille. Ils sont toujours masqués en mode superposition actif et suivent le réglage de la fenêtre en mode édition.
- Les trois boutons principaux de SCDDB partagent le même style. Les réglages de superposition, y compris les points de grille, restent accessibles depuis le tableau de bord.
- Application Windows compilée et installée localement ; ZIP source et documentation mis à jour. Tests non exécutés, aucune publication GitHub.

### 0.8.5.6 · local

- Le tableau de bord OBS répertorie les sources enregistrées avec aperçu, capteur/action, dates de création et de dernière ouverture, ainsi que les actions copier, modifier et supprimer.
- L’éditeur de tuile s’ouvre à côté d’une tuile existante. Les changements sont prévisualisés immédiatement et Annuler restaure l’état à l’ouverture.
- Les détails de connexion indiquent la disponibilité des capteurs, actions et données de débogage avec une aide. La superposition du tableau de bord s’ouvre dans une fenêtre séparée sur l’écran principal et propose les modes actif et édition.
- Compilation locale et ZIP du code source créés. Tests non exécutés ; la mesure avec au moins sept sources OBS reste à faire.

### 0.8.5.5 · local

- Les URL de requête invalides renvoient HTTP 400. Le corps est mis en mémoire jusqu’à 64 Kio puis décodé une seule fois en UTF-8. Aucun instantané télémétrique n’est construit sans client SSE.
- Après une évolution des champs SDK, seuls les profils, valeurs par défaut et tuiles concernés sont supprimés. Une copie `display-settings.json.pre-sdk-fields-backup` est créée avant le nettoyage, signalé dans l’interface.
- L’identifiant d’instance du serveur résout les révisions plus faibles après reconstruction des paramètres. Les impulsions utilisent `data.sampleAt` ; les instruments ne sont configurés qu’à leur création ou changement de profil et les tuiles hors ligne ne reconstruisent pas leur DOM à chaque trame.
- La saisie dans la recherche d’instrument n’enregistre plus de profils ; une sélection volontaire et la copie d’un lien OBS les enregistrent toujours. Les messages d’onglet disparaissent seuls ; la copie précise si l’adresse est locale ou celle de l’appareil et ferme le menu.
- Recherche harmonisée à partir de deux caractères. Les actions indisponibles sont désactivées ; les sources OBS supprimées affichent un bref avis. Les options de fenêtre, couleurs OBS et réactivation ont des noms plus précis. Le plein écran affiche brièvement l’aide souris/tactile.
- La langue native n’est actualisée qu’après un changement. Le comportement SSE avec au moins sept sources OBS n’a pas été mesuré conformément à la demande ; tests de régression ajoutés mais non exécutés. Compilation locale, aucune publication.

### 0.8.5.4 · local

- Les superpositions mémorisent seulement la révision de sélection du premier message. Seules les sélections ultérieures sont appliquées. Les fenêtres ordinaires n’envoient aucun signal périodique ; désinscription à la sortie du mode superposition et toujours à la fermeture.
- Présence limitée à neuf secondes et 128 fenêtres. Un minuteur ponctuel d’expiration et des notifications planifiées actualisent tous les clients lors des inscriptions, désinscriptions, réinitialisations et expirations. Aucun minuteur de présence sans entrée.
- Les anciennes clés d’alias inconnues sont nettoyées au chargement et à la modification ; les nouveaux alias restent strictement validés. Valeurs manquantes et listes gérées sans exception. Options d’état immuables mises en cache par identifiant de champ, puis effacées lors d’un nouveau catalogue.
- Constat du catalogue : DOOR_OPEN_STATE_OPENED = 1, DOOR_OPEN_STATE_CLOSED = 2. Ouvert et Fermer pour la valeur 1 restent corrects.
- Décimales toujours visibles ; pourcentages avec au moins une décimale, par exemple 10,0 %. Comptages entiers conservés. Tests comportementaux ajoutés pour états, alias, présence, révisions et formatage, non exécutés conformément à la demande.
- Ancien guide local 0.8.5.2 supprimé, liens corrigés. Formatage global optionnel non réalisé. Compilation locale uniquement, aucune publication.

## 0.8.5.3

- Les tuiles flottent au-dessus des autres pendant leur déplacement. Une position de dépôt invalide est signalée ; relâcher la tuile la ramène à sa position initiale. Grille, accrochage et contrôle des chevauchements à l’enregistrement conservés.
- Menu d’onglet : Activer dans la superposition sélectionne l’onglet dans les superpositions ouvertes sans changer le tableau de bord de commande. Option désactivée sans superposition enregistrée. Les fenêtres signalent leur présence ; les sessions fermées ou interrompues expirent sous neuf secondes. Avec la sélection automatique, le choix manuel reste actif jusqu’au prochain changement de rôle/situation.
- Libellés d’état contextuels DE/EN/FR pour éclairage, énergie, portes, verrouillage, train, boost, armes et atmosphère. Alias personnalisés par tuile dans le menu contextuel, également utilisés par sa source OBS. Un alias vide rétablit le libellé par défaut.
- Les boutons indiquent l’action suivante selon l’état disponible : Ouvrir/Fermer ou Allumer/Éteindre. Si l’état est inconnu : Basculer. Les tuiles d’action conservent leur nom avec la commande ajoutée.
- Version 0.8.5.3. Aucun test exécuté ; compilation locale uniquement, aucune publication.

## 0.8.5.2

- Vérification : ancienne attente de repli RSI corrigée dans le test de couleurs. Les 53 tests et contrôles natifs réussissent, ainsi que l’intégration gRPC de l’EXE compilée et le démarrage autonome sans SDK externe.

- Compléments 0.8.5.2 : style Projet 1492 turquoise/vert, fond sombre et impulsion orange par défaut pour les nouveaux paramètres ; choix de couleurs existants conservés. Sélection du style par boutons. Modification du titre via clic droit → Modifier le titre dans un petit dialogue.
- Le dialogue ne reconstruit les listes d’actions que lorsqu’elles changent, en conservant recherche, catégorie et sélection. Marqueurs de réinitialisation distincts par origine et onglet : chaque session est nettoyée et rechargée une fois sans effacer les nouvelles valeurs locales ni perdre le jeton administrateur.
- app/package.json est la source unique de version pour interface web, serveur, catalogue, compilation SEA et fichier C# généré. Nouvelle tentative HTTP 403 commune dans SettingsClient ; un compteur de réinitialisation empêche d’enregistrer ou de connecter une phrase secrète supprimée pendant son déchiffrement asynchrone. Versions à quatre composantes conservées ; version 0.8.5-beta publiée inchangée. Tests adaptés mais non exécutés ; compilation locale uniquement.

- Sélection des tuiles : boutons Tout / Capteurs / Actions avec nombre d’entrées filtrées. Les actions du jeu sont rechargées régulièrement, y compris dans le dialogue ouvert. Changer de type réinitialise la catégorie ; la recherche inclut les noms et descriptions des capteurs associés. Les actions connues peuvent être préparées hors connexion ; leur déclenchement exige toujours l’autorisation du jeu.
- Nouvelle section 05 / Réinitialisation avec confirmation : supprimer paramètres, tableaux de bord, sources, couleurs, phrases secrètes et sauvegardes de configuration ; désactiver l’accès réseau. Les données du navigateur natif sont effacées ; les autres vues sont réinitialisées à leur prochaine connexion. Fichiers du programme et archives du projet conservés.
- Version 0.8.5.2 sans suffixe bêta. Compilation locale uniquement ; aucun test exécuté, aucune publication sur GitHub.

- Correctifs : tolérance pour les bords de tuiles jointifs et migration des anciennes grilles (1–10 colonnes) ; les actions compatibles sont conservées dans le filtre Capteurs. Paramètres, actions et ouverture du tableau de bord renouvellent les jetons d’interface expirés après HTTP 403 avec une seule nouvelle tentative. Les déconnexions vident la liste d’actions ; le chargement réussi du tableau de bord natif revérifie l’enregistrement du raccourci.

## 0.8.5-beta

- « Réactiver la superposition » dans la zone de notification et 04 / Tableau de bord. Infobulle expliquant le rétablissement du menu plein écran ; aide de la fenêtre indiquant les deux chemins. Les fenêtres masquées manuellement ou par une action redeviennent visibles et interactives.
- Les actions mobiGlas/carte stellaire réussies depuis SCDDB basculent les superpositions configurées. Les actions refusées ne les modifient pas. Couplage de session avec les actions externes, pas un état du jeu lu par télémétrie. Touches dans le jeu non observées ; sources OBS et tableaux de bord ordinaires restent visibles.
- Recherche dans le texte dès deux caractères, même au milieu d’un mot, dans les chemins de données, descriptions et noms d’actions.
- Curseur Tout / Capteurs / Actions sous les catégories. Catégories et éléments filtrés ensemble ; ancienne case des actions seules supprimée. Capteurs avec actions compatibles facultatives ; actions seules sélectionnables directement.
- Style juste sous le titre : automatique / manuel. Fabricants et couleurs personnalisées visibles uniquement en sélection manuelle. Les deux interrupteurs de cadre sur une ligne.
- DE/EN/FR actualisés. Nouvelle arborescence et chemin SDK conservés ; réglages personnels sous %LOCALAPPDATA%\SCDDB.

## 0.8.4-beta

- Réglages des tuiles : interrupteurs « Afficher le cadre » indépendants pour tableau de bord/superposition et OBS. Sans cadre, fond, bordure, jauge et courbe disparaissent ; nom et valeur restent visibles. Les liens des sources existantes restent valides.
- « Utiliser le style du fabricant » applique la palette inspirée du fabricant actuellement signalé. Fabricant absent ou inconnu : couleurs choisies conservées. Pris en charge : RSI, Drake, Aegis, Anvil, Origin, MISC, Crusader et ARGO.
- Texte et contenu s’adaptent aux dimensions et à la longueur du texte, y compris dans les sources OBS redimensionnées ; suppression de l’ancienne taille de police maximale.
- Passage involontaire des clics corrigé : les fenêtres interactives gardent une surface de saisie pratiquement invisible (alpha 1/255), même à 100 % de transparence. Déplacements terminés proprement lors d’une perte de focus/capture ; styles natifs inchangés non réécrits en boucle.
- Lien Discord et petit logo Projekt1492 lié au site dans SCDDB et les README. Ancienne attribution « by » remplacée dans les fichiers maintenus ; logo inclus localement.
- Schéma actuel du SDK, événements et API d’actions revérifiés : aucun état d’ouverture de mobiGlas transmis. Masquage par menu et raccourci manuel conservés.

## 0.8.3-beta

- Les nouveaux onglets démarrent avec une grille de points discrète et vide, sans emplacements 4 × 4. Ajoutez des tuiles avec + ou le clic droit ; les onglets déverrouillés affichent leurs dimensions en unités de grille.
- Interrupteur par tuile pour masquer les valeurs absentes dans la superposition. Le mode de passage des clics masque les boutons d’action.
- Superposition : raccourci Windows global modifiable, Ctrl + Maj + # par défaut. Seules les fenêtres de superposition basculent ; un même raccourci bascule plusieurs superpositions ensemble.
- Menu des onglets : activation automatique pour FPS, pilote, tourelle, équipage, passager, extraction minière, récupération, scan et navigation quantique. Sélection automatique activable par fenêtre. Les modes spécialisés sont prioritaires ; sans correspondance, l’onglet actuel est conservé.
- Le menu pause signalé masque temporairement les superpositions et laisse passer les entrées. Le SDK actuel ne fournit pas l’état d’ouverture de mobiGlas ; utilisez le raccourci.
- Onglets, tuiles et profils existants conservés. Documentation et paquet Windows comprennent README et historiques DE/EN/FR.

- README allemand, anglais et français réorganisés autour du tableau de bord, des superpositions et des fenêtres multiples ; sources navigateur OBS présentées comme un complément pratique pour les streamers.
- Anciennes descriptions de grille et résumés en double supprimés ; instructions, prérequis et liens documentaires harmonisés entre les langues.

- Le ZIP Windows 0.8.2-beta existant a également reçu les README et historiques actualisés, sans modification de ses exécutables.

## 0.8.2-beta

- Clics du tableau de bord réparés avec une surface WebView2 composée au lieu de la transparence globale par couleur.
- Menu de superposition dans chaque en-tête : transparence, premier plan et passage des clics conservés indépendamment.
- Transparence par interrupteur ; curseur affiché seulement si elle est activée, y compris dans 04 / Tableau de bord.
- Valeurs initiales et bouton de rétablissement de l’interaction dans la fenêtre principale.
- Les anciens réglages globaux de premier plan et de clics ne s’appliquent plus à toutes les fenêtres. Onglets, profils et liens OBS conservés.
- Premier plan géré par une seule fenêtre native indépendante, sans fenêtre de fond distincte.
- Windows 10 version 1903 ou ultérieure / Windows 11 ; DLL WPF WebView2 incluse dans le ZIP.
- 31 tests automatisés et vérifications natives ; deux tableaux de bord Windows simultanés testés avec de vrais clics.

## 0.8.1-beta

- Curseur de transparence du fond de 0 à 100 % dans 04 / Tableau de bord ; le texte et les tuiles conservent leur propre apparence.
- Maintien facultatif des fenêtres Windows du tableau de bord au premier plan.
- Superposition passive : sans cadre ni prise de focus, les clics atteignent la fenêtre située derrière, même sous les tuiles visibles.
- Menus, grille et poignées masqués en mode passif. Retour à l’édition depuis la fenêtre principale ou Ouvrir dans la zone de notification.
- Paramètres centralisés, conservés et appliqués en direct à toutes les fenêtres ; onglets, profils et liens OBS préservés.
- Guide en trois langues pour activer Game Telemetry Actions et associer vehicle.state.lightsEnabled à v_lights.
- README, historique et nouvelle documentation de superposition actualisés en allemand, anglais et français.

## 0.8.0-rc1

- Disposition libre avec grille de points de 10 à 100 px, déplacement, redimensionnement, alignement, prévention des chevauchements et verrouillage des onglets.
- Actions fournies par le jeu utilisables en tuiles et associations capteur/action compatibles issues du SDK externe.
- Palette globale par fabricant ou faction, couleurs propres à chaque tuile.
- Plusieurs fenêtres d’application partageant les mêmes onglets.
- Conservation des paramètres et identifiants de sources avec sauvegarde.

## Versions antérieures (résumé)

- **0.7.4-beta :** recherche de mises à jour GitHub, lien de téléchargement, onglets partagés nommés, menus contextuels, sélection adaptative et grilles par onglet avec migration.
- **0.7.3-beta :** menu plein écran masqué automatiquement, sections repliées et réglages de streaming réorganisés, suppression du bouton Quitter du Web.
- **0.7.2-beta :** ouverture directe du tableau de bord par QR, amélioration du cookie d’accès et nettoyage du paramètre d’accès.
- **0.7.1-beta :** accès LAN privé sur autorisation explicite, QR local et révocation, édition partagée, gRPC 1.14.7.
- **0.7.0-beta :** ZIP Windows bêta et sources/outils de compilation publiés ; SDK externe et catalogues générés exclus de Git.
- **0.6.0-alpha :** nouveau nom SCDDB, sources OBS fixes et mises à jour en direct, DE/EN/FR, tableau de bord Web ou natif, tuiles adaptatives et migration.
- **0.5.0-alpha :** valeurs centrées, titres agrandis, historique facultatif de 60 secondes et transparence ; retrait des mentions de projet des instruments OBS.
- **0.4.0-alpha :** bouton PayPal, fenêtre WebView2, zone de notification et choix à la fermeture.
- **0.3.0-alpha :** nom SC2OBS, logo, icônes et mentions de marque.
- **0.2.0-alpha :** application autonome, catalogue complet, catégories/recherche, aperçu et liens OBS, palettes et couleurs manuelles.
- **0.1.0-alpha :** premiers instruments, télémétrie locale, phrase secrète protégée et ZIP Windows.

Les entrées historiques détaillées avant la version 0.8.0 figurent dans [l’historique allemand](CHANGELOG.md).
