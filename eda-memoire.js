// EDA V13 - MEMOIRE F
// Systeme : Idees, pas mots. Long stockage, compression douce, oubli doux.
// Jamais de saturation. Jamais d'effacement des idees importantes.

const EDA_MEMOIRE = {

  KEY: 'eda_v13_memoire',

  // Creer une memoire vide
  creerVide() {
    return {
      nom: "Gardien Royal",
      preferences: {
        style: "doux, normal, pas robot",
        aime: [],
        eviter: []
      },
      ideesImportantes: [],
      sujetsRecents: [],
      resumes: [],
      convDetail: [],
      derniereVisite: new Date().toISOString()
    };
  },

  // Charger la memoire
  charger() {
    try {
      const data = localStorage.getItem(this.KEY);
      if (!data) return this.creerVide();
      const m = JSON.parse(data);
      // Securite : si un champ manque, on le recree
      if (!m.nom) m.nom = "Gardien Royal";
      if (!Array.isArray(m.ideesImportantes)) m.ideesImportantes = [];
      if (!Array.isArray(m.sujetsRecents)) m.sujetsRecents = [];
      if (!Array.isArray(m.resumes)) m.resumes = [];
      if (!Array.isArray(m.convDetail)) m.convDetail = [];
      return m;
    } catch (e) {
      return this.creerVide();
    }
  },

  // Sauver la memoire
  sauver(m) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(m));
    } catch (e) {
      // Si stockage plein, on compresse d'urgence puis on re-essaie
      m.convDetail = m.convDetail.slice(-10);
      m.sujetsRecents = m.sujetsRecents.slice(-10);
      try {
        localStorage.setItem(this.KEY, JSON.stringify(m));
      } catch (e2) {}
    }
  },

  // Extraire l'IDEE, pas les mots
  // On transforme une phrase en idees simples
  extraireIdee(texte) {
    if (!texte) return [];
    const t = texte.toLowerCase();
    const idees = [];

    if (t.includes("fatigu")) idees.push("Fatigue");
    if (t.includes("stress") || t.includes("angoisse") || t.includes("anxieux")) idees.push("Stress");
    if (t.includes("dormir") || t.includes("sommeil") || t.includes("insomnie")) idees.push("Probleme sommeil");
    if (t.includes("heureux") || t.includes("content") || t.includes("bien") || t.includes("super")) idees.push("Humeur positive");
    if (t.includes("triste") || t.includes("pleur") || t.includes("mal")) idees.push("Tristesse");
    if (t.includes("colere") || t.includes("enerve") || t.includes("fache")) idees.push("Colere");
    if (t.includes("bouddha")) idees.push("Sensible a Bouddha");
    if (t.includes("maya") || t.includes("quetzal")) idees.push("Sensible a Maya");
    if (t.includes("thot") || t.includes("hermes")) idees.push("Sensible a Thot-Hermes");
    if (t.includes("yeshua") || t.includes("jesus")) idees.push("Sensible a Yeshua");
    if (t.includes("pharaon") || t.includes("maat") || t.includes("maât")) idees.push("Sensible a Pharaons Maat");
    if (t.includes("lumiere") || t.includes("lumière")) idees.push("Cherche la Lumiere");
    if (t.includes("travail")) idees.push("Sujet travail");
    if (t.includes("famille") || t.includes("maman") || t.includes("papa") || t.includes("frere") || t.includes("soeur")) idees.push("Sujet famille");
    if (t.includes("amour") || t.includes("coeur")) idees.push("Sujet amour");
    if (t.includes("argent") || t.includes("travail") || t.includes("business")) idees.push("Sujet argent travail");
    if (t.includes("j'en ai marre") || t.includes("jen ai marre")) idees.push("Expression cle : J'en ai marre");
    if (t.includes("merci")) idees.push("Expression cle : Merci");

    return idees;
  },

  // Apprendre : quand tu parles ou EDA parle
  apprendre(texte, role) {
    const m = this.charger();
    const idees = this.extraireIdee(texte);

    // 1. Detail du jour, pour temps reel. Max 20 messages.
    m.convDetail.push({
      role: role,
      text: texte,
      heure: new Date().toISOString(),
      idees: idees
    });
    if (m.convDetail.length > 20) {
      m.convDetail = m.convDetail.slice(-20);
    }

    // 2. Sujets recents
    idees.forEach(function(id) {
      if (m.sujetsRecents.indexOf(id) === -1) {
        m.sujetsRecents.push(id);
      }
    });

    // 3. Idees importantes : on garde pour toujours, JAMAIS efface
    idees.forEach(function(id) {
      if (id.indexOf("Sensible") === 0 || id.indexOf("Expression") === 0 || id === "Cherche la Lumiere") {
        if (m.ideesImportantes.indexOf(id) === -1) {
          m.ideesImportantes.push(id);
        }
      }
    });

    // 4. Detecter le nom : "je m'appelle ..."
    const bas = texte.toLowerCase();
    if (bas.includes("je m'appelle")) {
      const parties = texte.split(/je m'appelle/i);
      if (parties[1]) {
        const nomBrut = parties[1].trim().split(" ")[0].replace(/[^a-zA-Zà-ÿ]/g, "");
        if (nomBrut.length >= 2) {
          m.nom = nomBrut.charAt(0).toUpperCase() + nomBrut.slice(1).toLowerCase();
        }
      }
    }

    m.derniereVisite = new Date().toISOString();
    this.sauver(m);
    this.nettoyageDoux();
    return m;
  },

  // COMPRESSION + OUBLI DOUX
  // On ne supprime jamais par nombre de mots.
  // On compresse les anciens, on garde les idees importantes.
  nettoyageDoux() {
    const m = this.charger();

    // Si trop de sujets recents, on les transforme en resume
    if (m.sujetsRecents.length > 15) {
      const anciens = m.sujetsRecents.slice(0, 5);
      m.resumes.push({
        date: new Date().toISOString().slice(0, 10),
        idees: anciens.join(", ")
      });
      m.sujetsRecents = m.sujetsRecents.slice(-10);
    }

    // On garde max 30 resumes, les plus recents
    if (m.resumes.length > 30) {
      m.resumes = m.resumes.slice(-30);
    }

    // On ne touche JAMAIS a ideesImportantes et nom
    this.sauver(m);
  },

  // Contexte pour l'IA : on donne les idees, pas 10000 mots
  contextePourIA() {
    const m = this.charger();
    const idees = m.ideesImportantes.length ? m.ideesImportantes.join(", ") : "aucune encore";
    const sujets = m.sujetsRecents.slice(-10).length ? m.sujetsRecents.slice(-10).join(", ") : "aucun";
    let resumesTexte = "aucun";
    if (m.resumes.length) {
      resumesTexte = m.resumes.slice(-3).map(function(r) {
        return r.date + " : " + r.idees;
      }).join(" | ");
    }
    let convTexte = "aucune";
    if (m.convDetail.length) {
      convTexte = m.convDetail.map(function(c) {
        const qui = c.role === "user" ? "Gardien : " : "EDA : ";
        return qui + c.text;
      }).join("\n");
    }

    return "Nom du Gardien : " + m.nom +
      "\nIdees importantes a ne jamais oublier : " + idees +
      "\nSujets recents : " + sujets +
      "\nResumes des derniers jours : " + resumesTexte +
      "\nDerniere conversation detail (20 derniers) :\n" + convTexte;
  },

  // Effacer tout, pour recommencer
  effacerTout() {
    localStorage.removeItem(this.KEY);
  }
};
