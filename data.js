// Ville et signalements entièrement fictifs. Coordonnées [y, x] en mètres.
const CITY = {
  land: [[0,520],[120,470],[230,520],[330,430],[450,470],[560,390],[680,430],[800,340],[900,390],[1000,330],[1000,1700],[0,1700]],
  parks: [
    { name: ["Parc des Pins", "Pine Park"], at: [815,1210], poly: [[735,1080],[735,1345],[890,1345],[890,1080]] },
    { name: ["Jardin du Port", "Harbour Garden"], at: [335,610], poly: [[290,545],[290,680],[385,680],[385,520]] }
  ],
  main: [
    [[0,700],[180,700],[420,720],[700,720],[1000,690]], [[0,1040],[1000,1040]], [[0,1400],[1000,1400]],
    [[230,540],[230,1700]], [[500,480],[500,1700]], [[710,450],[710,1700]], [[910,410],[910,1700]]
  ],
  small: [
    [[90,520],[90,1700]], [[165,700],[165,1700]], [[320,720],[320,1700]], [[410,720],[410,1700]],
    [[570,720],[570,1700]], [[640,720],[640,1400]], [[800,720],[800,1080]], [[800,1400],[800,1700]],
    [[0,820],[710,820]], [[0,930],[1000,930]], [[230,1160],[710,1160]], [[0,1280],[710,1280]],
    [[0,1510],[1000,1510]], [[230,1610],[910,1610]], [[500,580],[910,560]]
  ],
  names: [[["Vieux-Port","Old Harbour"],[590,630]],[["Centre","Downtown"],[455,985]],[["Les Hauteurs","The Heights"],[760,1555]],[["Quartier Sud","South Side"],[130,1220]]],
  sea: [["Baie d'Azur","Azure Bay"],[520,190]]
};
const SEED = [
  [1,"road",["Nid-de-poule profond","Deep pothole"],["Devant l'arrêt de bus, dangereux la nuit.","In front of the bus stop, dangerous at night."],[500,860],"new",1],
  [2,"light",["Lampadaire éteint","Street light out"],["Toute la rue est dans le noir.","The whole street is dark."],[320,1160],"wip",3],
  [3,"waste",["Dépôt sauvage","Illegal dumping"],["Meubles et gravats sur le trottoir.","Furniture and rubble on the pavement."],[165,1280],"new",2],
  [4,"green",["Arbre penché","Leaning tree"],["Une branche touche les câbles.","A branch is touching the cables."],[745,1190],"wip",5],
  [5,"road",["Trottoir affaissé","Sunken pavement"],["Passage impossible avec une poussette.","No way through with a pushchair."],[570,1040],"done",16,6],
  [6,"light",["Câble apparent","Exposed cable"],["Boîtier ouvert au pied du poteau.","Open box at the foot of the pole."],[710,1510],"new",0],
  [7,"waste",["Bac cassé","Broken bin"],["Le couvercle est arraché.","The lid has come off."],[410,820],"done",12,3],
  [8,"green",["Banc cassé","Broken bench"],["Deux lattes manquent.","Two slats are missing."],[350,600],"new",4],
  [9,"road",["Marquage effacé","Faded crossing"],["Passage piéton près de l'école.","Pedestrian crossing near the school."],[230,1040],"wip",8],
  [10,"light",["Feu piéton en panne","Pedestrian signal down"],["Reste rouge en permanence.","Always stays red."],[910,1400],"done",21,2],
  [11,"waste",["Corbeille pleine","Overflowing bin"],["Près de l'entrée du marché.","Near the market entrance."],[570,720],"new",1],
  [12,"road",["Grille de rue cassée","Broken street grate"],["Un cône a été posé par un voisin.","A neighbour has put a cone there."],[90,930],"new",2]
];
