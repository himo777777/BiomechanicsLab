# BiomechanicsLab

Interaktiv 3D-visualisering för ortopedisk utbildning.

## Funktioner

- **Höftled** - Ledkrafter, hävarmsberäkning, kraftvisualisering
- **Knäled** - Kinematik, patellofemorala krafter, ligament
- **Axelled** - Anatomi, impingement-zonen
- **Ryggrad** - Disktryck vid olika hållningar
- **Fotled** - Anatomi, vanliga skador

## Installation

```bash
cd BiomechanicsLab
python -m venv venv
source venv/bin/activate  # Mac/Linux
pip install -r requirements.txt
python app.py
```

Öppna http://localhost:5002 i webbläsaren.

## Användning

### Kliniskt läge
Visar detaljerade kontroller och beräkningar för kliniker.

### Patientläge
Klicka på "Patientläge" för förenklade förklaringar med vardagsspråk - perfekt att visa för patienter under konsultationer.

## Teknologi

- **Backend:** Flask (Python)
- **3D-grafik:** Three.js
- **Beräkningar:** Biomechaniska modeller baserade på vetenskaplig litteratur

## API

### POST /api/hip/forces
Beräknar höftledskrafter.

### POST /api/knee/forces
Beräknar patellofemorala och tibiofemorala krafter.

### POST /api/spine/pressure
Beräknar intervertebralt disktryck.
