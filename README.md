# ⚡ JARVIS — DSA Command Center

<p align="center">
  <img src="https://img.shields.io/badge/JARVIS-NEURAL%20CORE-00D9FF?style=for-the-badge&logoColor=white" />
  <img src="https://img.shields.io/badge/DSA-LEARNING%20PLATFORM-8B5CF6?style=for-the-badge" />
  <img src="https://img.shields.io/badge/STATUS-ACTIVE-00C853?style=for-the-badge" />
</p>

<h3 align="center">
  Your Personal Interactive DSA Learning Universe.
</h3>

<p align="center">
  Explore. Practice. Track. Master.
</p>

<p align="center">
  <i>One command center. Every algorithm. Infinite possibilities.</i>
</p>

---

## 🌌 Introducing JARVIS

**JARVIS** is an interactive Data Structures and Algorithms learning platform inspired by Striver's A2Z DSA Roadmap.

Designed around a futuristic AI-inspired interface, JARVIS transforms traditional DSA preparation into an interactive visual learning experience.

At its heart lies the **JARVIS Neural Core**, a glowing central orb that acts as the starting point of your learning journey.

From this central core, 18 major DSA topics branch out into an interconnected knowledge graph. Each topic contains individual coding questions that learners can explore and track.

No endless static lists. No boring dashboards.

Just an interactive universe for mastering DSA.

---

## 🖥️ Project Showcase

### 01. JARVIS Neural Core

<p align="center">
  <img src="docs/assets/jarvis-home.webp" alt="JARVIS Neural Core Landing Screen" width="100%"/>
</p>

<p align="center">
  <b>The Beginning of Your DSA Journey</b>
</p>

The central JARVIS orb represents the heart of the application. It provides a futuristic entry point into the complete DSA learning roadmap, along with an overview of your learning progress.

**Highlights:**
- Animated neural-core visualization.
- Futuristic dark interface.
- Solved question counter.
- Total topic progress.
- Interactive JARVIS assistant interface.
- Direct entry into the DSA roadmap.

### 02. Interactive DSA Knowledge Graph

<p align="center">
  <img src="docs/assets/jarvis-roadmap.webp" alt="JARVIS Interactive DSA Roadmap" width="100%"/>
</p>

<p align="center">
  <b>18 Topics. One Connected Learning Universe.</b>
</p>

The knowledge graph transforms the entire DSA roadmap into connected branches emerging from the JARVIS Neural Core.

Each branch represents a major DSA category, with individual questions organized under their respective topics.

**Highlights:**
- 18 major DSA learning categories.
- Interactive topic branches.
- Connected question nodes.
- Visual learning progress.
- Expandable topic exploration.
- Dynamic graph-based navigation.

---

## ✨ Core Features

| Feature | Description |
|---|---|
| 🧠 Neural Core | Central JARVIS orb and learning command center |
| 🌐 Knowledge Graph | Interactive visualization of DSA topics |
| 📚 DSA Roadmap | Organized learning structure inspired by Striver |
| 🎯 Question Explorer | Explore individual coding questions |
| 📊 Progress Tracking | Monitor solved and remaining questions |
| ⚡ Interactive UI | Animated connections and dynamic nodes |
| 🌙 Dark Interface | Futuristic dark-themed visual experience |

---

## 📚 DSA Learning Roadmap

JARVIS organizes DSA preparation into 18 major categories.

| No. | Topic | Questions |
|:---:|---|:---:|
| 01 | Learn the Basics | 8 |
| 02 | Sorting Techniques | 5 |
| 03 | Arrays | 26 |
| 04 | Binary Search | 20 |
| 05 | Strings | 16 |
| 06 | Linked Lists | 22 |
| 07 | Recursion & Backtracking | 16 |
| 08 | Bit Manipulation | 5 |
| 09 | Stack & Queues | 17 |
| 10 | Sliding Window | 3 |
| 11 | Heaps | 4 |
| 12 | Greedy Algorithms | 5 |
| 13 | Binary Trees | 20 |
| 14 | Binary Search Trees | 14 |
| 15 | Graphs | 23 |
| 16 | Dynamic Programming | 23 |
| 17 | Tries | 3 |
| 18 | Advanced Maths | 5 |
| | **Total** | **235** |

<p align="center">
  <img src="https://img.shields.io/badge/TOTAL%20QUESTIONS-235-00D9FF?style=for-the-badge"/>
  <img src="https://img.shields.io/badge/TOPICS-18-8B5CF6?style=for-the-badge"/>
</p>

---

## 🧠 How JARVIS Works

The application follows a hierarchical learning structure:

```text
                       ⚡ JARVIS
                    NEURAL CORE
                         |
                   DSA ROADMAP
                         |
          +--------------+--------------+
          |              |              |
        ARRAYS         STRINGS       LINKED LISTS
          |              |              |
       Questions      Questions      Questions
          |              |              |
       Problems       Problems       Problems
          |              |              |
       Solutions      Solutions      Solutions
```

### Learning Architecture

```mermaid
flowchart TD
    A(("⚡ JARVIS")) --> B["18 DSA Topics"]
    B --> C["Arrays"]
    B --> D["Strings"]
    B --> E["Linked Lists"]
    B --> F["Binary Search"]
    B --> G["Trees"]
    B --> H["Graphs"]
    B --> I["Dynamic Programming"]

    C --> J["Individual Questions"]
    D --> J
    E --> J
    F --> J
    G --> J
    H --> J
    I --> J

    J --> K["Problem Details"]
    K --> L["Learning Progress"]
    K --> M["Problem Solving"]
```

---

## 🎯 Learning Progress

JARVIS uses visual progress indicators to organize the learning journey.

| Status | Meaning |
|---|---|
| ⚪ Not Started | Question not attempted |
| 🔵 In Progress | Currently working on it |
| 🟢 Completed | Question successfully solved |

The landing screen displays the overall solved-question count and topic completion percentage.

---

## 🛠️ Technology Stack

The project uses modern frontend technologies to create an interactive learning experience.

| Technology | Purpose |
|---|---|
| React.js | Frontend application |
| JavaScript / TypeScript | Application logic |
| Tailwind CSS | Styling and UI |
| SVG / Graph Visualization | Interactive knowledge graph |
| Lucide Icons | Interface icons |

*Refer to the actual project dependencies for the complete technology stack.*

---

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
```

### 2. Navigate to the Project

```bash
cd YOUR_PROJECT_FOLDER
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

### 5. Open the Application

Visit the local URL displayed in your terminal.

---

## 📂 Project Structure

```text
JARVIS/
│
├── public/
│   └── assets/
│
├── src/
│   ├── components/
│   ├── data/
│   ├── hooks/
│   ├── services/
│   ├── styles/
│   ├── App.jsx
│   └── main.jsx
│
├── docs/
│   └── assets/
│       ├── jarvis-home.webp
│       └── jarvis-roadmap.webp
│
├── package.json
└── README.md
```

*Illustrative structure; adapt it to the actual repository.*

---

## 🔮 Future Enhancements

- [ ] AI-powered coding assistant.
- [ ] Integrated code editor.
- [ ] AI-generated problem explanations.
- [ ] Personalized question recommendations.
- [ ] Daily coding streaks.
- [ ] Advanced learning analytics.
- [ ] Topic-wise mastery tracking.
- [ ] Personalized learning paths.
- [ ] More coding platform integrations.

---

## 📖 Learning Resources

JARVIS is inspired by Striver's A2Z DSA learning roadmap.

🔗 **[Striver's A2Z DSA Sheet — Take U Forward](https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/)**

JARVIS is an independent learning project and is not officially affiliated with Take U Forward.

---

## 🤝 Contributions

Contributions, suggestions, and improvements are welcome!

1. Fork the repository.
2. Create a new branch.
3. Make your changes.
4. Submit a pull request.

---

## 👨‍💻 Built With Passion

JARVIS is built for developers, students, and problem-solving enthusiasts who want to make their DSA learning journey more organized and engaging.

<p align="center">
  <img src="https://img.shields.io/badge/BUILT%20FOR-DSA%20MASTERY-8B5CF6?style=for-the-badge"/>
  <img src="https://img.shields.io/badge/POWERED%20BY-CURIOSITY-00D9FF?style=for-the-badge"/>
</p>

<h2 align="center">⚡ JARVIS — NEURAL CORE</h2>

<h3 align="center">Your Journey. Your Progress. Your JARVIS.</h3>

<p align="center">
  <i>One problem at a time. One concept at a time. One step closer to mastery.</i>
</p>
