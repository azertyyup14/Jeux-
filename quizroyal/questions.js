// Questions par catégorie : une ligne = « question|réponse ».
window.CATS = [
 {k:'geo',   n:'Géographie',          gem:'Saphir',    c:'#2f7bff', d:'#163f99'},
 {k:'div',   n:'Divertissement',      gem:'Rubis',     c:'#ff3b6b', d:'#99163a'},
 {k:'hist',  n:'Histoire',            gem:'Topaze',    c:'#ffc21f', d:'#9c6a00'},
 {k:'art',   n:'Arts & Littérature',  gem:'Améthyste', c:'#a855f7', d:'#5b1f99'},
 {k:'sci',   n:'Sciences & Nature',   gem:'Émeraude',  c:'#22c55e', d:'#0f6b32'},
 {k:'sport', n:'Sport & Loisirs',     gem:'Ambre',     c:'#ff8a1f', d:'#9c4a00'},
];
window.QTEXT = {
geo:`Quelle est la capitale de l'Australie ?|Canberra
Quelle est la capitale du Canada ?|Ottawa
Quelle est la capitale du Brésil ?|Brasília
Quelle est la capitale de la Turquie ?|Ankara
Quelle est la capitale de l'Espagne ?|Madrid
Quelle est la capitale du Portugal ?|Lisbonne
Quelle est la capitale de la Norvège ?|Oslo
Quelle est la capitale de l'Égypte ?|Le Caire
Quelle est la capitale de l'Argentine ?|Buenos Aires
Quelle est la capitale de la Suisse ?|Berne
Quelle est la capitale du Maroc ?|Rabat
Quelle est la capitale de la Russie ?|Moscou
Quelle est la capitale de la Grèce ?|Athènes
Quelle est la capitale de l'Irlande ?|Dublin
Quelle est la capitale de la Belgique ?|Bruxelles
Quelle est la capitale des Pays-Bas ?|Amsterdam
Quelle est la capitale de la Chine ?|Pékin
Quelle est la capitale de l'Inde ?|New Delhi
Quelle est la capitale du Mexique ?|Mexico
Quelle est la capitale de la Pologne ?|Varsovie
Quelle est la capitale de l'Islande ?|Reykjavik
Quelle est la capitale de l'Écosse ?|Édimbourg
Quel pays a pour capitale Wellington ?|La Nouvelle-Zélande
Quel pays a pour capitale Lima ?|Le Pérou
Quel pays a pour capitale Nairobi ?|Le Kenya
Quel pays a pour capitale Stockholm ?|La Suède
Quel pays a pour capitale Copenhague ?|Le Danemark
Quel pays a pour capitale Helsinki ?|La Finlande
Quel pays a pour capitale Bangkok ?|La Thaïlande
Quel pays a pour capitale Séoul ?|La Corée du Sud
Quel pays a pour capitale Vienne ?|L'Autriche
Quel pays a pour capitale Prague ?|La République tchèque
Quel pays a pour capitale Dakar ?|Le Sénégal
Quel pays a pour capitale Alger ?|L'Algérie
Quel pays a pour capitale Tunis ?|La Tunisie
Quel pays a pour capitale Budapest ?|La Hongrie
Quel est le plus long fleuve de France ?|La Loire
Quel fleuve traverse Paris ?|La Seine
Quelle rivière rejoint le Rhône à Lyon ?|La Saône
Quel fleuve traverse Londres ?|La Tamise
Quel est le plus long fleuve d'Afrique ?|Le Nil
Quel est le plus long fleuve d'Europe ?|La Volga
Dans quel pays coule la plus grande partie de l'Amazone ?|Le Brésil
Quel est le plus grand océan du monde ?|L'océan Pacifique
Quel océan borde la côte ouest de la France ?|L'océan Atlantique
Dans quel océan se trouve Madagascar ?|L'océan Indien
Quelle mer borde Marseille ?|La mer Méditerranée
Quelle mer sépare la France de l'Angleterre ?|La Manche
Quel est le plus grand désert chaud du monde ?|Le Sahara
Quel désert s'étend entre la Mongolie et la Chine ?|Le désert de Gobi
Quel est le plus haut sommet du monde ?|L'Everest
Dans quelle chaîne de montagnes se trouve l'Everest ?|L'Himalaya
Quel est le plus haut sommet d'Europe occidentale ?|Le mont Blanc
Quelle est la plus haute montagne d'Afrique ?|Le Kilimandjaro
Dans quel pays se trouve le Kilimandjaro ?|La Tanzanie
Quelle chaîne de montagnes sépare la France de l'Espagne ?|Les Pyrénées
Quel volcan a détruit Pompéi ?|Le Vésuve
Sur quelle île française se trouve le Piton de la Fournaise ?|La Réunion
Quelle île française se trouve en Méditerranée ?|La Corse
Quelle est la plus grande île du monde ?|Le Groenland
Quel pays est formé de plus de 17 000 îles ?|L'Indonésie
Quel est le plus grand pays du monde ?|La Russie
Quel est le pays le plus peuplé du monde ?|L'Inde
Quel est le plus petit pays du monde ?|Le Vatican
Quel est le plus grand pays d'Amérique du Sud ?|Le Brésil
Quel pays d'Afrique a le plus d'habitants ?|Le Nigeria
Quel pays a la forme d'une botte ?|L'Italie
Quel pays est surnommé « le pays du Soleil-Levant » ?|Le Japon
Quelle ville est surnommée « la Grosse Pomme » ?|New York
Quelle ville est surnommée « la Ville rose » ?|Toulouse
Quelle ville est surnommée « la Cité des papes » ?|Avignon
Quel pays est « le plat pays » de la chanson de Jacques Brel ?|La Belgique
Dans quel pays se trouve le Machu Picchu ?|Le Pérou
Dans quel pays se trouvent les pyramides de Gizeh ?|L'Égypte
Dans quelle ville se trouve la Sagrada Família ?|Barcelone
Dans quelle ville se trouve la statue du Christ Rédempteur ?|Rio de Janeiro
Dans quel pays se trouve le Grand Canyon ?|Les États-Unis
Dans quel pays se trouve la ville de Marrakech ?|Le Maroc
Dans quel pays se trouve la ville de Kyoto ?|Le Japon
Dans quel pays se trouve Dubaï ?|Les Émirats arabes unis
Dans quel pays se trouve Saint-Pétersbourg ?|La Russie
Dans quel pays se trouve la tour penchée de Pise ?|L'Italie
Dans quelle région se trouve le Mont-Saint-Michel ?|La Normandie
Dans quelle vallée se trouvent les châteaux de Chambord et Chenonceau ?|La vallée de la Loire
Quelle ville française accueille un célèbre festival de cinéma en mai ?|Cannes
Quelle est la deuxième plus grande ville de France ?|Marseille
Quel département porte le numéro 75 ?|Paris
Dans quelle ville se trouve le siège officiel du Parlement européen ?|Strasbourg
Quelle est la plus grande ville d'Australie ?|Sydney
Quel canal relie la Méditerranée à la mer Rouge ?|Le canal de Suez
Quel canal relie l'océan Atlantique au Pacifique ?|Le canal de Panama
Quel détroit sépare l'Europe de l'Afrique ?|Le détroit de Gibraltar
Quelle est la monnaie du Royaume-Uni ?|La livre sterling
Quelle est la monnaie du Japon ?|Le yen
Quel pays a une feuille d'érable sur son drapeau ?|Le Canada
Quel pays a un drapeau blanc avec un disque rouge au centre ?|Le Japon
Quelles sont les trois couleurs du drapeau italien ?|Vert, blanc, rouge
Quels deux pays se partagent les chutes du Niagara ?|Les États-Unis et le Canada
Quel est le plus grand lac d'Afrique ?|Le lac Victoria
Quel pays porte le nom de la ligne imaginaire qui le traverse ?|L'Équateur
Quel est le nom de la plus grande forêt tropicale du monde ?|L'Amazonie
Quel cap marque l'extrémité sud de l'Amérique du Sud ?|Le cap Horn
Dans quel pays vit-on avec des kangourous en liberté ?|L'Australie
Quelle est la capitale de la Catalogne ?|Barcelone
Quel est l'autre département français de l'océan Indien, avec La Réunion ?|Mayotte
Combien de pays ont une frontière avec la France métropolitaine ?|8
Quel est le pays le plus au nord de l'Europe continentale ?|La Norvège
Quelle ville est la capitale de l'Allemagne ?|Berlin
Quelle grande ville américaine est surnommée « la ville des anges » ?|Los Angeles
Dans quel pays se trouve le lac Titicaca, avec la Bolivie ?|Le Pérou`,
hist:`En quelle année a eu lieu la prise de la Bastille ?|1789
Qui fut le premier empereur des Français ?|Napoléon Ier
Sur quelle île Napoléon est-il mort ?|Sainte-Hélène
Quelle bataille de 1815 marque la défaite finale de Napoléon ?|Waterloo
Quel roi de France était surnommé le Roi-Soleil ?|Louis XIV
Combien d'années a régné Louis XIV ?|72 ans
Quel roi de France a été guillotiné en 1793 ?|Louis XVI
Quelle reine de France a été guillotinée en 1793 ?|Marie-Antoinette
Comment appelle-t-on la période de la Révolution marquée par de nombreuses exécutions ?|La Terreur
Quel texte a été adopté en août 1789 ?|La Déclaration des droits de l'homme et du citoyen
Quelle est la devise de la République française ?|Liberté, Égalité, Fraternité
Quel est l'hymne national français ?|La Marseillaise
Qui a écrit La Marseillaise ?|Rouget de Lisle
Quel personnage symbolise la République française ?|Marianne
Quelle jeune femme a mené les armées françaises pendant la guerre de Cent Ans ?|Jeanne d'Arc
Quel chef gaulois s'est rendu à Jules César après Alésia ?|Vercingétorix
Quel homme d'État romain a été assassiné en 44 av. J.-C. ?|Jules César
Quelle reine d'Égypte a séduit Jules César puis Marc Antoine ?|Cléopâtre
Quel jeune pharaon a été retrouvé avec un célèbre masque d'or ?|Toutânkhamon
Quel pharaon a régné 66 ans et fait construire Abou Simbel ?|Ramsès II
Quelle écriture utilisaient les anciens Égyptiens ?|Les hiéroglyphes
Quel savant français a déchiffré les hiéroglyphes ?|Champollion
Quel empereur a été couronné le jour de Noël de l'an 800 ?|Charlemagne
Quel roi de France était surnommé « Saint Louis » ?|Louis IX
Quel roi de France est associé à la « poule au pot » ?|Henri IV
Quel édit d'Henri IV a accordé la liberté de culte aux protestants ?|L'édit de Nantes
Quel massacre de protestants a eu lieu à Paris en 1572 ?|La Saint-Barthélemy
Quel roi de France a accueilli Léonard de Vinci ?|François Ier
En quelle année a eu lieu la bataille de Marignan ?|1515
Quelle reine, épouse d'Henri II, a été la mère de trois rois ?|Catherine de Médicis
Quel roi d'Angleterre a eu six épouses ?|Henri VIII
Quelle reine a régné 70 ans sur le Royaume-Uni ?|Élisabeth II
En quelle année Guillaume le Conquérant a-t-il conquis l'Angleterre ?|1066
Quelle tapisserie raconte la conquête de l'Angleterre par Guillaume le Conquérant ?|La tapisserie de Bayeux
Quelle grande épidémie a ravagé l'Europe au XIVe siècle ?|La peste noire
Comment appelle-t-on les expéditions des chrétiens vers Jérusalem au Moyen Âge ?|Les croisades
Quel ordre de moines-soldats a été supprimé par Philippe le Bel ?|Les Templiers
Quelle période suit le Moyen Âge ?|La Renaissance
Quel peuple de Scandinavie naviguait sur des drakkars ?|Les Vikings
Quelle civilisation a construit le Machu Picchu ?|Les Incas
Quelle civilisation a construit la cité de Chichén Itzá ?|Les Mayas
Quel empire a été fondé par Gengis Khan ?|L'Empire mongol
Quelle cité grecque est considérée comme le berceau de la démocratie ?|Athènes
Quel héros grec a eu l'idée du cheval de Troie ?|Ulysse
Quelle ville romaine a été ensevelie par le Vésuve en 79 ?|Pompéi
Comment appelait-on les combattants des arènes romaines ?|Les gladiateurs
Quelle était la capitale de l'Empire byzantin ?|Constantinople
Quel est le nom actuel de Constantinople ?|Istanbul
Qui a découvert l'Amérique en 1492 ?|Christophe Colomb
Quel navigateur a dirigé la première expédition autour du monde ?|Magellan
Quel marchand vénitien a raconté son voyage en Chine ?|Marco Polo
Qui a été le premier homme à atteindre le pôle Sud ?|Roald Amundsen
Quel bateau a amené des colons anglais en Amérique en 1620 ?|Le Mayflower
En quelle année les États-Unis ont-ils déclaré leur indépendance ?|1776
Qui fut le premier président des États-Unis ?|George Washington
Quelle guerre a opposé le Nord et le Sud des États-Unis ?|La guerre de Sécession
Quel président américain a aboli l'esclavage ?|Abraham Lincoln
Quel président américain a été assassiné à Dallas en 1963 ?|John F. Kennedy
Qui a été le premier président noir des États-Unis ?|Barack Obama
Quel pasteur a prononcé le discours « I have a dream » ?|Martin Luther King
Qui est devenu président de l'Afrique du Sud après 27 ans de prison ?|Nelson Mandela
Quel homme a mené l'Inde vers l'indépendance par la non-violence ?|Gandhi
Quel pays a offert la statue de la Liberté aux États-Unis ?|La France
Quel monument a été construit pour l'Exposition universelle de 1889 ?|La tour Eiffel
En quelle année a commencé la Première Guerre mondiale ?|1914
Comment surnommait-on les soldats français de la Première Guerre mondiale ?|Les poilus
Quelle terrible bataille a eu lieu en 1916 dans la Meuse ?|Verdun
Quel traité a mis fin à la Première Guerre mondiale en 1919 ?|Le traité de Versailles
Comment s'appelait la ligne de fortifications française d'avant 1940 ?|La ligne Maginot
Quel général a lancé l'appel du 18 juin 1940 ?|Charles de Gaulle
Quel jour a eu lieu le débarquement en Normandie ?|Le 6 juin 1944
En quelle année s'est terminée la Seconde Guerre mondiale ?|1945
Quel Premier ministre a dirigé le Royaume-Uni pendant la Seconde Guerre mondiale ?|Winston Churchill
Quelle ville japonaise a été frappée par la première bombe atomique ?|Hiroshima
Comment appelle-t-on l'opposition entre les États-Unis et l'URSS après 1945 ?|La guerre froide
En quelle année est tombé le mur de Berlin ?|1989
Quel pays a été réunifié en 1990 ?|L'Allemagne
Quel pays a lancé le premier satellite, Spoutnik ?|L'URSS
Qui a été le premier homme dans l'espace ?|Youri Gagarine
Quelle femme a été la première à aller dans l'espace ?|Valentina Terechkova
Quelle mission a amené les premiers hommes sur la Lune ?|Apollo 11
Qui a été le premier homme à marcher sur la Lune ?|Neil Armstrong
Quel astronaute français est allé deux fois dans la Station spatiale internationale ?|Thomas Pesquet
Qui fut le premier président de la Ve République ?|Charles de Gaulle
En quelle année a été créée la Ve République ?|1958
Quel président a aboli la peine de mort en France en 1981 ?|François Mitterrand
En quelle année les Françaises ont-elles voté pour la première fois ?|1945
Quelle était la monnaie de la France avant l'euro ?|Le franc
En quelle année les pièces et billets en euros sont-ils arrivés ?|2002
Quel traité de 1957 a créé la Communauté économique européenne ?|Le traité de Rome
Quel mois de 1968 est resté célèbre en France pour ses grèves et manifestations ?|Mai
Quelle scientifique a été la première à recevoir deux prix Nobel ?|Marie Curie
Qui a inventé l'imprimerie en Europe ?|Gutenberg
Quel savant italien a été jugé pour avoir dit que la Terre tourne autour du Soleil ?|Galilée
Comment s'appelle la grotte ornée découverte en 1940 en Dordogne ?|Lascaux
Comment s'appelle le célèbre squelette d'australopithèque découvert en 1974 ?|Lucy
Quel grand animal laineux vivait pendant l'ère glaciaire ?|Le mammouth
Quel roi légendaire réunissait les chevaliers de la Table ronde ?|Le roi Arthur
Quelle ville du sud de la France est célèbre pour sa cité médiévale fortifiée ?|Carcassonne
Dans quel pays se trouve le mur d'Hadrien ?|Le Royaume-Uni
Quel était le dernier roi des Français, renversé en 1848 ?|Louis-Philippe
Quel empire était dirigé par des tsars ?|L'Empire russe
Quel navire a coulé en 1912 après avoir heurté un iceberg ?|Le Titanic
Quel régime politique la France avait-elle avant la Révolution ?|La monarchie
Quelle épidémie mondiale a commencé fin 2019 ?|Le Covid-19
En quelle année est sorti le premier iPhone ?|2007
Quel président français a fait construire la pyramide du Louvre ?|François Mitterrand
Quels frères ont fait le premier vol en avion motorisé en 1903 ?|Les frères Wright
Quels frères français ont inventé le cinématographe ?|Les frères Lumière`,
sci:`Quelle planète est la plus proche du Soleil ?|Mercure
Quelle est la plus grande planète du système solaire ?|Jupiter
Quelle planète est surnommée la planète rouge ?|Mars
Quelle planète est célèbre pour ses anneaux ?|Saturne
Quelle est la planète la plus chaude du système solaire ?|Vénus
Combien de planètes compte le système solaire ?|8
Quelle planète a perdu son statut de planète en 2006 ?|Pluton
Comment s'appelle notre galaxie ?|La Voie lactée
Quelle est l'étoile la plus proche de la Terre ?|Le Soleil
Combien de temps met la Terre pour faire le tour du Soleil ?|Un an
Quel robot de la NASA s'est posé sur Mars en 2021 ?|Perseverance
Quel instrument permet d'observer les étoiles ?|Le télescope
Quel instrument permet de voir les microbes ?|Le microscope
Quel instrument mesure la température ?|Le thermomètre
Comment appelle-t-on l'étude des étoiles et des planètes ?|L'astronomie
Quel gaz respirons-nous pour vivre ?|L'oxygène
Quel gaz est le plus abondant dans l'air ?|L'azote
Quel gaz les plantes absorbent-elles pour grandir ?|Le dioxyde de carbone
Quelle est la formule chimique de l'eau ?|H2O
À quelle température l'eau bout-elle au niveau de la mer ?|100 °C
Comment appelle-t-on le passage de l'eau liquide à la vapeur ?|L'évaporation
Quel est le symbole chimique de l'or ?|Au
Quel est le symbole chimique du fer ?|Fe
Quel métal est liquide à température ambiante ?|Le mercure
Quel est le minéral le plus dur ?|Le diamant
De quel élément est fait un diamant ?|Le carbone
Quelle couche de l'atmosphère nous protège des UV ?|La couche d'ozone
Quelle force nous attire vers le sol ?|La gravité
Quel savant aurait eu l'idée de la gravitation en voyant tomber une pomme ?|Isaac Newton
Quel savant a formulé la théorie de la relativité ?|Albert Einstein
Qui a découvert la pénicilline ?|Alexander Fleming
Quel savant français a mis au point le vaccin contre la rage ?|Louis Pasteur
Quel savant a proposé la théorie de l'évolution des espèces ?|Charles Darwin
Qui a inventé le téléphone ?|Graham Bell
Qui a mis au point l'ampoule électrique pratique ?|Thomas Edison
Qui a inventé la pile électrique ?|Alessandro Volta
Quelle unité mesure la puissance électrique ?|Le watt
À quelle vitesse se déplace la lumière, environ ?|300 000 km par seconde
Comment s'appelle la molécule qui porte notre information génétique ?|L'ADN
Combien de chromosomes possède un être humain ?|46
Combien d'os compte le squelette d'un adulte ?|206
Quel est le plus petit os du corps humain ?|L'étrier
Quel est le plus grand organe du corps humain ?|La peau
Quel organe pompe le sang dans le corps ?|Le cœur
Quel organe filtre le sang et produit l'urine ?|Les reins
Dans quel organe se trouvent les alvéoles ?|Les poumons
Quel est l'organe principal du système nerveux ?|Le cerveau
Combien de dents a un adulte ?|32
Quelle est la température normale du corps humain ?|37 °C
Combien de litres de sang a un adulte, environ ?|5 litres
Quelle vitamine notre peau fabrique-t-elle grâce au soleil ?|La vitamine D
Quelle maladie touchait les marins qui manquaient de vitamine C ?|Le scorbut
Quel insecte transmet le paludisme ?|Le moustique
Comment s'appelle le procédé par lequel les plantes utilisent la lumière pour se nourrir ?|La photosynthèse
Quel pigment donne leur couleur verte aux plantes ?|La chlorophylle
Quelle partie de la plante puise l'eau dans le sol ?|Les racines
Quel arbre produit les glands ?|Le chêne
Quel arbre produit les noix ?|Le noyer
Quelle grande fleur jaune se tourne vers le soleil ?|Le tournesol
Comment appelle-t-on les arbres qui gardent leurs aiguilles l'hiver, comme le sapin ?|Les conifères
Quel est le plus grand mammifère du monde ?|La baleine bleue
Quel est le plus grand poisson du monde ?|Le requin-baleine
Quel est l'animal terrestre le plus rapide ?|Le guépard
Quel est le plus grand oiseau du monde ?|L'autruche
Quel est le plus grand félin du monde ?|Le tigre
Quel mammifère est capable de voler ?|La chauve-souris
Quel mammifère pond des œufs et a un bec de canard ?|L'ornithorynque
Comment appelle-t-on les animaux qui portent leurs petits dans une poche ?|Les marsupiaux
Quel animal d'Australie vit dans les eucalyptus ?|Le koala
Quel animal change de couleur pour se camoufler ?|Le caméléon
Quel animal peut faire repousser sa queue ?|Le lézard
Quel oiseau de l'Antarctique ne peut pas voler ?|Le manchot
Combien de cœurs a une pieuvre ?|3
De quelle couleur est le sang d'une pieuvre ?|Bleu
Combien de pattes a une araignée ?|8
Combien de pattes a un insecte ?|6
Combien d'yeux a une abeille ?|5
Quel insecte devient un papillon ?|La chenille
Comment s'appelle le bébé de la grenouille ?|Le têtard
Quel animal produit le miel ?|L'abeille
Quel aliment ne se périme pratiquement jamais ?|Le miel
Comment appelle-t-on un animal qui mange de tout ?|Omnivore
Comment appelle-t-on un animal qui ne mange que des plantes ?|Herbivore
Comment appelle-t-on un scientifique qui étudie les fossiles et les dinosaures ?|Un paléontologue
Quel est le plus célèbre des dinosaures carnivores géants ?|Le tyrannosaure
Comment appelle-t-on le petit du cheval ?|Le poulain
Comment appelle-t-on le petit de la vache ?|Le veau
Comment appelle-t-on le petit de la chèvre ?|Le chevreau
Comment appelle-t-on la femelle du sanglier ?|La laie
Comment appelle-t-on le cri du cheval ?|Le hennissement
Comment appelle-t-on le cri du loup ?|Le hurlement
Quel oiseau est un symbole de la France ?|Le coq
Quel animal est surnommé le roi de la savane ?|Le lion
Quel mammifère a la plus longue gestation ?|L'éléphant
Comment s'appelle la peur des araignées ?|L'arachnophobie
Comment s'appelait le continent unique qui existait il y a 250 millions d'années ?|La Pangée
Comment appelle-t-on une vague géante provoquée par un séisme sous la mer ?|Un tsunami
Quelle échelle mesure la magnitude des séismes ?|L'échelle de Richter
Comment appelle-t-on la roche en fusion qui se trouve sous la terre ?|Le magma
Quelle couleur obtient-on en mélangeant le bleu et le jaune ?|Le vert
Combien de couleurs compte l'arc-en-ciel ?|7
Quel savant a découvert la radioactivité en 1896 ?|Henri Becquerel
Quel fruit contient le plus de vitamine C : l'orange, le kiwi ou la banane ?|Le kiwi
Combien de temps met la lumière du Soleil pour atteindre la Terre ?|Environ 8 minutes
Quel est l'état de l'eau quand elle gèle ?|Solide
Comment s'appelle la partie colorée de l'œil ?|L'iris
Quel est le nom du satellite naturel de la Terre ?|La Lune
Quel animal marin a huit bras et des ventouses ?|La pieuvre
Quel mammifère marin est connu pour son intelligence et ses sifflements ?|Le dauphin`,
div:`Comment s'appelle le plombier moustachu de Nintendo ?|Mario
Comment s'appelle le frère de Mario ?|Luigi
Quelle princesse Mario doit-il souvent sauver ?|Peach
Quel gorille était l'ennemi de Mario dans son premier jeu ?|Donkey Kong
Quel hérisson bleu est la mascotte de Sega ?|Sonic
Quel Pokémon jaune accompagne Sacha ?|Pikachu
Dans quel jeu construit-on un monde avec des blocs ?|Minecraft
Quel monstre vert explose dans Minecraft ?|Le Creeper
Quel jeu de Battle Royale est célèbre pour ses danses ?|Fortnite
Quel jeu vidéo a pour héros Link ?|The Legend of Zelda
Quel personnage jaune mange des pac-gommes dans un labyrinthe ?|Pac-Man
Dans quel jeu faut-il empiler des pièces qui tombent pour faire des lignes ?|Tetris
Quelle console Nintendo se joue en portable et sur la télé ?|La Nintendo Switch
Quelle entreprise fabrique la PlayStation ?|Sony
Quelle entreprise fabrique la Xbox ?|Microsoft
Comment s'appelle l'école de sorcellerie de Harry Potter ?|Poudlard
Comment s'appelle le meilleur ami roux de Harry Potter ?|Ron Weasley
Comment s'appelle le grand méchant de Harry Potter ?|Voldemort
Quel directeur à barbe blanche dirige Poudlard ?|Dumbledore
Comment s'appelle l'elfe de maison libéré par Harry ?|Dobby
Comment s'appelle le hobbit qui porte l'Anneau dans Le Seigneur des anneaux ?|Frodon
Quelle créature répète « mon précieux » ?|Gollum
Dans Le Roi Lion, comment s'appelle le père de Simba ?|Mufasa
Dans Le Roi Lion, comment s'appelle l'oncle méchant ?|Scar
Quel duo chante « Hakuna Matata » ?|Timon et Pumbaa
Comment s'appelle la reine aux pouvoirs de glace dans La Reine des neiges ?|Elsa
Comment s'appelle le bonhomme de neige de La Reine des neiges ?|Olaf
Comment s'appelle le cow-boy de Toy Story ?|Woody
Comment s'appelle le ranger de l'espace de Toy Story ?|Buzz l'Éclair
Quel poisson-clown se perd dans un film Pixar ?|Nemo
Quel ogre vert vit dans un marais ?|Shrek
Dans quel film Pixar un rat devient cuisinier à Paris ?|Ratatouille
Dans quel film Pixar une famille de super-héros se cache ?|Les Indestructibles
Quel petit robot nettoie la Terre dans un film Pixar ?|WALL-E
Dans quel film une maison s'envole grâce à des ballons ?|Là-haut
Quel film Pixar se passe dans la tête d'une fille nommée Riley ?|Vice-Versa
Quelle princesse polynésienne navigue sur l'océan chez Disney ?|Vaiana
Quelle princesse Disney a une très longue chevelure magique ?|Raiponce
Quelle princesse perd sa pantoufle de verre ?|Cendrillon
Quelle sirène rêve de vivre chez les humains ?|Ariel
Quel jeune homme possède une lampe avec un génie ?|Aladdin
Comment s'appelle le garçon élevé par les loups dans Le Livre de la jungle ?|Mowgli
Quel ours adore le miel et vit dans la Forêt des Rêves Bleus ?|Winnie l'ourson
Quel éléphant de Disney vole grâce à ses grandes oreilles ?|Dumbo
Quel personnage de Disney a un nez qui s'allonge quand il ment ?|Pinocchio
Quelle souris de Disney a de grandes oreilles rondes ?|Mickey
Comment s'appelle l'amoureuse de Mickey ?|Minnie
Quel canard de Disney est connu pour ses colères ?|Donald
Quels petits personnages jaunes travaillent pour Gru ?|Les Minions
Quels petits êtres bleus vivent dans des maisons-champignons ?|Les Schtroumpfs
Quel chat orange adore les lasagnes ?|Garfield
Quel chien est le compagnon de Charlie Brown ?|Snoopy
Quel chien résout des mystères avec Sammy ?|Scooby-Doo
Quelle éponge vit dans un ananas sous la mer ?|Bob l'éponge
Quelle famille jaune vit à Springfield ?|Les Simpson
Comment s'appelle le père de la famille Simpson ?|Homer
Comment s'appelle le chien de Tintin ?|Milou
Comment s'appelle le capitaine ami de Tintin ?|Le capitaine Haddock
Comment s'appelle le druide d'Astérix ?|Panoramix
Comment s'appelle le petit chien d'Obélix ?|Idéfix
Quel cow-boy tire plus vite que son ombre ?|Lucky Luke
Comment s'appelle le chien un peu bête de Lucky Luke ?|Rantanplan
Quel garçon de BD a une mèche blonde et dit « Tchô » ?|Titeuf
Quel animal est Babar ?|Un éléphant
Quel super-héros protège Gotham City ?|Batman
Quel est le vrai nom de Spider-Man ?|Peter Parker
De quelle planète vient Superman ?|Krypton
Quel super-héros possède le marteau Mjöllnir ?|Thor
Quel géant vert devient très fort quand il se met en colère ?|Hulk
Comment s'appelle le petit maître Jedi vert de Star Wars ?|Yoda
Qui est le père de Luke Skywalker ?|Dark Vador
Quel espion britannique porte le matricule 007 ?|James Bond
Quel pirate est joué par Johnny Depp dans Pirates des Caraïbes ?|Jack Sparrow
Quel réalisateur a fait E.T. et Jurassic Park ?|Steven Spielberg
Dans quel film des dinosaures vivent dans un parc d'attractions ?|Jurassic Park
Quel film raconte l'histoire de Jack et Rose sur un paquebot ?|Titanic
Quel film français de 2011 raconte l'amitié entre Philippe et Driss ?|Intouchables
Quel film de Dany Boon se passe dans le Nord, chez les Ch'tis ?|Bienvenue chez les Ch'tis
Quel acteur joue Obélix dans le premier film Astérix et Obélix ?|Gérard Depardieu
Quel film d'animation japonais met en scène une grosse créature nommée Totoro ?|Mon voisin Totoro
Dans quel manga Luffy veut-il devenir le roi des pirates ?|One Piece
Quel manga met en scène Goku et les boules de cristal ?|Dragon Ball
Quelle série raconte la vie de six amis à New York ?|Friends
Quelle série met en scène des enfants contre des monstres à Hawkins ?|Stranger Things
Quelle série coréenne met en scène des jeux d'enfants mortels ?|Squid Game
Quelle exploratrice de dessin animé a un sac à dos qui parle ?|Dora
Quelle poupée célèbre a pour ami Ken ?|Barbie
Quelle chanteuse française a chanté « Non, je ne regrette rien » ?|Édith Piaf
Quel chanteur était surnommé « le King » ?|Elvis Presley
Quel chanteur était surnommé « le roi de la pop » ?|Michael Jackson
Quel groupe britannique chantait « Yesterday » et « Let It Be » ?|Les Beatles
Quel chanteur français a chanté « Allumer le feu » ?|Johnny Hallyday
Quel groupe suédois chantait « Dancing Queen » ?|ABBA
Quelle chanteuse québécoise chante la chanson du film Titanic ?|Céline Dion
Quel chanteur belge a chanté « Alors on danse » ?|Stromae
Quelle chanteuse a chanté « Djadja » ?|Aya Nakamura
Quel chanteur a chanté « La Bohème » ?|Charles Aznavour
Quelle chanteuse américaine a chanté « Shake It Off » ?|Taylor Swift
Quel duo français a chanté « Get Lucky » ?|Daft Punk
Comment s'appelle le grand concours européen de la chanson ?|L'Eurovision
Quelle émission de télé fait chanter des candidats face à des jurés qui se retournent ?|The Voice
Quelle émission de télé met en compétition des cuisiniers ?|Top Chef
Dans quel jeu de cartes faut-il annoncer quand il ne reste qu'une carte ?|Uno
Dans quel jeu de société achète-t-on des rues et des gares ?|Le Monopoly
Combien de musiciens compte un quatuor ?|4
Quel instrument à six cordes accompagne souvent les chansons au coin du feu ?|La guitare
Dans quel film un extraterrestre veut « téléphoner maison » ?|E.T.`,
art:`Qui a peint La Joconde ?|Léonard de Vinci
Dans quel musée est exposée La Joconde ?|Le Louvre
Quel peintre néerlandais s'est coupé une partie de l'oreille ?|Vincent van Gogh
Qui a peint La Nuit étoilée ?|Vincent van Gogh
Quel peintre espagnol a peint Guernica ?|Pablo Picasso
Quel mouvement artistique Picasso a-t-il fondé avec Georges Braque ?|Le cubisme
Qui a peint Les Nymphéas ?|Claude Monet
Quel mouvement de peinture tire son nom d'un tableau de Monet ?|L'impressionnisme
Quel peintre est célèbre pour ses danseuses ?|Edgar Degas
Quel peintre français est parti peindre à Tahiti ?|Paul Gauguin
Qui a peint Le Déjeuner sur l'herbe ?|Édouard Manet
Qui a peint Le Cri ?|Edvard Munch
Quel peintre surréaliste a peint des montres molles ?|Salvador Dalí
Quel artiste est célèbre pour ses boîtes de soupe Campbell ?|Andy Warhol
Qui a peint La Jeune Fille à la perle ?|Vermeer
Quel artiste de rue britannique garde son identité secrète ?|Banksy
Qui a peint le plafond de la chapelle Sixtine ?|Michel-Ange
Qui a sculpté Le Penseur ?|Auguste Rodin
Quelle célèbre statue grecque sans bras est exposée au Louvre ?|La Vénus de Milo
Quel architecte a conçu la pyramide du Louvre ?|Ieoh Ming Pei
Quel ingénieur a donné son nom à la tour Eiffel ?|Gustave Eiffel
Quel architecte catalan a conçu la Sagrada Família ?|Antoni Gaudí
Quel style d'architecture a des cathédrales avec vitraux et arcs-boutants ?|Le gothique
Comment s'appelle l'opéra de Paris inauguré en 1875 ?|L'opéra Garnier
Qui a écrit Les Misérables ?|Victor Hugo
Qui a écrit Notre-Dame de Paris ?|Victor Hugo
Quel bossu sonne les cloches de Notre-Dame ?|Quasimodo
Quel ancien forçat est le héros des Misérables ?|Jean Valjean
Quelle petite fille est maltraitée par les Thénardier ?|Cosette
Quel poète a écrit « Demain, dès l'aube… » ?|Victor Hugo
Qui a écrit Le Petit Prince ?|Antoine de Saint-Exupéry
Qui a écrit Vingt Mille Lieues sous les mers ?|Jules Verne
Quel capitaine commande le sous-marin Nautilus ?|Le capitaine Nemo
Comment s'appelle le héros du Tour du monde en quatre-vingts jours ?|Phileas Fogg
Qui a écrit Les Trois Mousquetaires ?|Alexandre Dumas
Quel jeune Gascon rejoint les Trois Mousquetaires ?|D'Artagnan
Qui a écrit Le Comte de Monte-Cristo ?|Alexandre Dumas
Qui a écrit la fable Le Corbeau et le Renard ?|Jean de La Fontaine
Que tient le corbeau dans son bec dans la fable ?|Un fromage
Dans quelle fable un animal lent bat-il un animal rapide ?|Le Lièvre et la Tortue
Qui a écrit Le Malade imaginaire ?|Molière
Quel personnage de Molière est un avare ?|Harpagon
Qui a écrit Roméo et Juliette ?|William Shakespeare
Qui a écrit Candide ?|Voltaire
Qui a écrit Germinal ?|Émile Zola
Qui a écrit L'Étranger ?|Albert Camus
Qui a écrit Les Fleurs du mal ?|Charles Baudelaire
Quel poète a écrit Le Dormeur du val ?|Arthur Rimbaud
Qui a écrit Bel-Ami ?|Guy de Maupassant
Qui a écrit À la recherche du temps perdu ?|Marcel Proust
Quel petit gâteau fait remonter des souvenirs chez Proust ?|La madeleine
Qui a écrit les aventures de Harry Potter ?|J. K. Rowling
Qui a écrit Le Seigneur des anneaux ?|J. R. R. Tolkien
Qui a écrit Charlie et la Chocolaterie ?|Roald Dahl
Qui a écrit Alice au pays des merveilles ?|Lewis Carroll
Quel animal pressé entraîne Alice au pays des merveilles ?|Le lapin blanc
Qui a écrit Le Monde de Narnia ?|C. S. Lewis
Quel est le prénom de l'héroïne de Hunger Games ?|Katniss
Qui a écrit 1984 ?|George Orwell
Qui a écrit Le Vieil Homme et la Mer ?|Ernest Hemingway
Qui a écrit les contes du Petit Chaperon rouge et du Chat botté ?|Charles Perrault
Quels frères allemands ont écrit Hansel et Gretel ?|Les frères Grimm
Qui a écrit La Petite Sirène ?|Hans Christian Andersen
Quel personnage de conte vole les bottes de sept lieues de l'ogre ?|Le Petit Poucet
Dans quel conte une jeune fille dort-elle pendant cent ans ?|La Belle au bois dormant
Dans quel conte une citrouille se transforme-t-elle en carrosse ?|Cendrillon
Dans quel conte une jeune fille vit-elle chez sept nains ?|Blanche-Neige
Qui a écrit Robinson Crusoé ?|Daniel Defoe
Comment s'appelle le compagnon de Robinson Crusoé ?|Vendredi
Qui a créé le détective Sherlock Holmes ?|Arthur Conan Doyle
Comment s'appelle l'ami et assistant de Sherlock Holmes ?|Le docteur Watson
Quel détective belge a été créé par Agatha Christie ?|Hercule Poirot
Quel gentleman cambrioleur a été créé par Maurice Leblanc ?|Arsène Lupin
Qui a écrit Dracula ?|Bram Stoker
Qui a écrit Frankenstein ?|Mary Shelley
Qui a écrit Pinocchio ?|Carlo Collodi
Qui a écrit Le Livre de la jungle ?|Rudyard Kipling
Comment s'appelle la fée qui accompagne Peter Pan ?|La fée Clochette
Quel pirate de Peter Pan a un crochet à la place de la main ?|Le capitaine Crochet
Qui a écrit Don Quichotte ?|Cervantès
Contre quoi Don Quichotte se bat-il en les prenant pour des géants ?|Des moulins à vent
Quel fantôme hante l'Opéra dans le roman de Gaston Leroux ?|Le Fantôme de l'Opéra
Qui a écrit Le Petit Nicolas avec le dessinateur Sempé ?|René Goscinny
Quel dessinateur a créé Astérix avec Goscinny ?|Albert Uderzo
Qui a créé Tintin ?|Hergé
Qui a écrit Les Contes du chat perché ?|Marcel Aymé
Qui a composé La Flûte enchantée ?|Mozart
Quel compositeur devenu sourd a écrit la 9e symphonie ?|Beethoven
Qui a composé Les Quatre Saisons ?|Vivaldi
Qui a composé le Boléro ?|Maurice Ravel
Quel compositeur russe a écrit Casse-Noisette ?|Tchaïkovski
Quelle danse se pratique sur pointes, en tutu ?|La danse classique
Combien de touches compte un piano classique ?|88
Quel instrument se joue avec un archet et se pose sur l'épaule ?|Le violon
À quelle famille d'instruments appartiennent la trompette et le trombone ?|Les cuivres
Qui est le roi des dieux grecs ?|Zeus
Quel dieu grec règne sur les mers ?|Poséidon
Quelle créature a des serpents à la place des cheveux ?|Méduse
Quel héros grec a affronté le Minotaure ?|Thésée
Quel héros grec a accompli douze travaux ?|Hercule
Quel héros a mis dix ans à rentrer chez lui après la guerre de Troie ?|Ulysse
Quel poète grec a écrit L'Iliade et L'Odyssée ?|Homère
Quel cheval ailé apparaît dans la mythologie grecque ?|Pégase
Quel dieu nordique manie un marteau ?|Thor
Quelle chanson de geste raconte la mort du chevalier Roland ?|La Chanson de Roland
Quel art japonais consiste à plier du papier ?|L'origami
Quel art japonais consiste à cultiver des arbres miniatures ?|Le bonsaï
Comment appelle-t-on une peinture qui représente des fruits, des fleurs ou des objets ?|Une nature morte
Comment appelle-t-on un tableau qui représente une personne ?|Un portrait`,
sport:`Combien de joueurs compte une équipe de football sur le terrain ?|11
Combien de joueurs compte une équipe de rugby à XV sur le terrain ?|15
Combien de joueurs par équipe sur un terrain de basket ?|5
Combien de joueurs compte une équipe de handball sur le terrain ?|7
Dans quel sport utilise-t-on un volant ?|Le badminton
Quel tournoi de tennis se joue sur terre battue à Paris ?|Roland-Garros
Quel tournoi de tennis se joue sur gazon à Londres ?|Wimbledon
Quel joueur espagnol a gagné 14 fois Roland-Garros ?|Rafael Nadal
Quel joueur suisse a gagné 8 fois Wimbledon ?|Roger Federer
Quel joueur serbe a gagné 24 titres du Grand Chelem ?|Novak Djokovic
Quelle joueuse américaine a gagné 23 titres du Grand Chelem ?|Serena Williams
Combien vaut le premier point gagné dans un jeu de tennis ?|15
Comment appelle-t-on un service gagnant que l'adversaire ne touche pas ?|Un ace
Quelle grande course cycliste a lieu chaque été en France ?|Le Tour de France
De quelle couleur est le maillot du leader du Tour de France ?|Jaune
Quel maillot récompense le meilleur grimpeur du Tour de France ?|Le maillot à pois
Quel cycliste français surnommé « le Blaireau » a gagné 5 Tours de France ?|Bernard Hinault
Quel pays a gagné la Coupe du monde de football 2018 ?|La France
Quel pays a gagné la Coupe du monde de football 2022 ?|L'Argentine
Quel pays a gagné le plus de Coupes du monde de football ?|Le Brésil
Quel joueur argentin a gagné 8 Ballons d'or ?|Lionel Messi
Quel joueur portugais est surnommé CR7 ?|Cristiano Ronaldo
Quel Français a marqué un triplé en finale de la Coupe du monde 2022 ?|Kylian Mbappé
Quel joueur a marqué deux buts de la tête en finale de la Coupe du monde 1998 ?|Zinédine Zidane
Quel joueur brésilien est surnommé « le Roi » du football ?|Pelé
Combien de temps dure un match de football, sans prolongations ?|90 minutes
Quel carton entraîne l'expulsion d'un joueur de football ?|Le carton rouge
Quel club de football joue au Parc des Princes ?|Le Paris Saint-Germain
Que signifie le sigle OM ?|Olympique de Marseille
Dans quelle ville joue le club du Real ?|Madrid
Quel club anglais joue à Anfield ?|Liverpool
Quel est le surnom de l'équipe de France de football ?|Les Bleus
Dans quel sport marque-t-on des essais ?|Le rugby
Combien de points vaut un essai au rugby ?|5
Quel tournoi de rugby oppose chaque année six pays européens ?|Le Tournoi des Six Nations
Quel sport pratique Antoine Dupont ?|Le rugby
Dans quel sport fait-on un « dunk » ?|Le basket
Quel basketteur américain est surnommé « King James » ?|LeBron James
Quel basketteur français de plus de 2,20 m joue en NBA ?|Victor Wembanyama
Quel sport pratiquait Tony Parker ?|Le basket
Dans quel sport l'équipe de France est-elle surnommée « les Experts » ?|Le handball
Tous les combien d'années ont lieu les Jeux olympiques d'été ?|Tous les 4 ans
Quelle ville a accueilli les Jeux olympiques d'été de 2024 ?|Paris
Quelle ville accueillera les Jeux olympiques d'été de 2028 ?|Los Angeles
Combien d'anneaux figurent sur le drapeau olympique ?|5
Dans quel pays sont nés les Jeux olympiques antiques ?|La Grèce
Quel Français a relancé les Jeux olympiques modernes ?|Pierre de Coubertin
Quel sprinteur jamaïcain détient le record du 100 mètres ?|Usain Bolt
Quelle distance fait un marathon ?|42,195 km
Quel nageur américain a gagné 23 médailles d'or olympiques ?|Michael Phelps
Quel nageur français a gagné 4 médailles d'or aux JO de Paris 2024 ?|Léon Marchand
Quel judoka français a gagné plusieurs titres olympiques et mesure plus de 2 m ?|Teddy Riner
De quel pays vient le judo ?|Le Japon
Quelle est la couleur de ceinture la plus célèbre des experts au judo ?|Noire
Quel sport de combat japonais oppose des lutteurs très lourds ?|Le sumo
Quel art martial coréen utilise beaucoup les coups de pied ?|Le taekwondo
Dans quel sport monte-t-on sur un ring ?|La boxe
Quel sport pratique-t-on avec un fleuret, une épée ou un sabre ?|L'escrime
Quel sport combine natation, vélo et course à pied ?|Le triathlon
Combien d'épreuves compte le décathlon ?|10
Quel sport pratique Kevin Mayer ?|Le décathlon
Quel sport combine ski de fond et tir à la carabine ?|Le biathlon
Quel sport pratiquait Martin Fourcade ?|Le biathlon
Dans quel sport fait-on des figures sur une poutre ?|La gymnastique
Quelle gymnaste américaine est l'une des plus titrées de l'histoire ?|Simone Biles
Quel sport se joue à cheval avec un maillet ?|Le polo
Quel sport se joue avec une batte et est très populaire aux États-Unis ?|Le baseball
Comment s'appelle la grande finale du football américain ?|Le Super Bowl
Quel sport utilise un palet sur la glace ?|Le hockey sur glace
Quel sport de glisse se pratique sur les vagues ?|Le surf
Quel sport est devenu olympique en 2021 avec des figures sur une planche à roulettes ?|Le skateboard
Quel sport se pratique en descendant une rivière sur un bateau gonflable ?|Le rafting
Quel sport utilise un arc et des flèches ?|Le tir à l'arc
Quelle course automobile dure 24 heures dans la Sarthe ?|Les 24 Heures du Mans
Quel pilote allemand a gagné 7 titres mondiaux de Formule 1 ?|Michael Schumacher
Quel pilote britannique a gagné 7 titres mondiaux de Formule 1 ?|Lewis Hamilton
Quelle écurie de Formule 1 a un cheval cabré pour emblème ?|Ferrari
Comment s'appelle la course de voile en solitaire autour du monde sans escale ?|Le Vendée Globe
Quel sport consiste à lancer des boules le plus près possible du cochonnet ?|La pétanque
Combien de quilles faut-il faire tomber au bowling ?|10
Comment appelle-t-on le fait de renverser toutes les quilles du premier coup ?|Un strike
Combien de trous compte un parcours de golf ?|18
Comment appelle-t-on le fait de mettre la balle dans le trou en un seul coup au golf ?|Un trou en un
Quel sport se pratique avec une raquette et une petite balle sur une table ?|Le tennis de table
Combien de cases compte un échiquier ?|64
Quelle pièce des échecs se déplace en L ?|Le cavalier
Quelle est la pièce la plus puissante aux échecs ?|La dame
Comment appelle-t-on la fin d'une partie d'échecs quand le roi ne peut plus s'échapper ?|Échec et mat
Combien de pièces y a-t-il en tout au début d'une partie d'échecs ?|32
Combien de pions a chaque joueur au jeu de dames ?|20
Combien de cartes compte un jeu de cartes classique ?|52
Combien de faces a un dé classique ?|6
Quel jeu consiste à placer des mots sur une grille pour marquer des points ?|Le Scrabble
Quel jeu de société consiste à trouver le coupable, l'arme et la pièce ?|Le Cluedo
Quel casse-tête cubique a des faces de couleurs à remettre en ordre ?|Le Rubik's Cube
Quel jeu de cartes avec atout est très populaire en France ?|La belote
Quel jeu de construction danois utilise des petites briques ?|Lego
Quel jeu consiste à retrouver des paires de cartes identiques ?|Le memory
Quel loisir consiste à grimper sur des parois rocheuses ?|L'escalade
Quel loisir consiste à fabriquer des vêtements avec des aiguilles et de la laine ?|Le tricot
Quel sport consiste à glisser sur la glace avec des lames sous les chaussures ?|Le patinage
Qui a inventé le basket en 1891 ?|James Naismith
Quel boxeur américain était surnommé « Iron Mike » ?|Mike Tyson
Quel boxeur a dit « Je vole comme un papillon et je pique comme une abeille » ?|Mohamed Ali
Dans quel sport utilise-t-on des crampons et un piolet en montagne ?|L'alpinisme
Combien de joueurs compte une équipe de volley-ball sur le terrain ?|6
Combien de sets faut-il gagner pour remporter un match de tennis masculin en Grand Chelem ?|3`
};
