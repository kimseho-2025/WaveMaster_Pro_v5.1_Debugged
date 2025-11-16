# CLAUDE.md

## Project Overview

**WaveMaster Pro v5.1 (Debugged)**

This is an audio/signal processing application project currently in its initial setup phase.

---

## Technology Stack

### Current Status
This is a newly initialized repository. The technology stack will be defined based on project requirements.

### Recommended Stack (To Be Confirmed)
- **Language:** [To be determined - Python/JavaScript/C++/Rust]
- **Framework:** [To be determined based on language choice]
- **Audio Processing:** [Potential libraries: librosa, aubio, Web Audio API, JUCE, etc.]
- **Version Control:** Git

---

## Project Structure

### Current Structure
```
WaveMaster_Pro_v5.1_Debugged/
├── .git/                    # Git version control
├── README.md                # Project title
└── CLAUDE.md                # This file
```

### Proposed Structure (To Be Implemented)
```
WaveMaster_Pro_v5.1_Debugged/
├── src/                     # Source code
│   ├── core/                # Core audio processing logic
│   ├── ui/                  # User interface components
│   ├── utils/               # Utility functions
│   └── config/              # Configuration files
├── tests/                   # Test files
│   ├── unit/                # Unit tests
│   └── integration/         # Integration tests
├── docs/                    # Documentation
│   ├── api/                 # API documentation
│   └── user-guide/          # User guide
├── examples/                # Example usage and sample files
├── dist/                    # Build output (gitignored)
├── node_modules/            # Dependencies (gitignored if Node.js)
├── .gitignore               # Git ignore rules
├── package.json             # Dependencies and scripts (if Node.js)
├── README.md                # Project overview
├── CLAUDE.md                # This file - AI assistant context
└── LICENSE                  # License file
```

---

## Coding Conventions

### To Be Established

The following conventions should be defined once the tech stack is chosen:

#### General Principles
- Write clean, readable, and maintainable code
- Follow SOLID principles
- Write self-documenting code with clear naming
- Comment complex algorithms and business logic
- Keep functions small and focused on single responsibility

#### Code Style (Example for common languages)

**For JavaScript/TypeScript:**
- Use 2 or 4 spaces for indentation
- Use camelCase for variables and functions
- Use PascalCase for classes and components
- Use UPPER_CASE for constants
- Use ESLint and Prettier for code formatting
- Prefer `const` over `let`, avoid `var`

**For Python:**
- Follow PEP 8 style guide
- Use 4 spaces for indentation
- Use snake_case for functions and variables
- Use PascalCase for classes
- Maximum line length: 88 or 100 characters
- Use type hints where appropriate

**For C++:**
- Follow Google C++ Style Guide or similar
- Use snake_case or camelCase consistently
- Use RAII principles
- Prefer smart pointers over raw pointers

#### File Naming
- Use descriptive names
- Use kebab-case or snake_case for file names
- Match file names to primary class/component names

#### Git Commit Messages
- Use conventional commits format:
  - `feat:` for new features
  - `fix:` for bug fixes
  - `docs:` for documentation changes
  - `refactor:` for code refactoring
  - `test:` for test additions/changes
  - `chore:` for maintenance tasks
- Write clear, concise commit messages
- Use imperative mood ("Add feature" not "Added feature")

---

## Important Configuration Files

### To Be Created

#### Essential Configurations Needed:

1. **`.gitignore`**
   - Ignore build artifacts
   - Ignore dependency directories
   - Ignore IDE-specific files
   - Ignore environment files with secrets
   - Ignore OS-specific files

2. **Package Manager Configuration**
   - `package.json` (Node.js)
   - `requirements.txt` / `pyproject.toml` (Python)
   - `Cargo.toml` (Rust)
   - `CMakeLists.txt` (C++)

3. **Linting and Formatting**
   - `.eslintrc.js` / `.eslintrc.json` (JavaScript/TypeScript)
   - `.prettierrc` (Prettier)
   - `.pylintrc` / `pyproject.toml` (Python)
   - `.clang-format` (C++)

4. **TypeScript Configuration** (if applicable)
   - `tsconfig.json` with strict mode enabled

5. **Build Configuration**
   - Webpack, Vite, Rollup, or similar (for web projects)
   - Build scripts in package.json

6. **Testing Configuration**
   - Jest, Vitest, pytest, or framework-specific test config

7. **CI/CD**
   - `.github/workflows/` for GitHub Actions
   - Automated testing and linting on PRs

8. **Editor Configuration**
   - `.editorconfig` for consistent coding styles across editors

---

## Development Workflow

### Setup (To Be Defined)
```bash
# Clone repository
git clone <repository-url>
cd WaveMaster_Pro_v5.1_Debugged

# Install dependencies
# [Command based on chosen tech stack]

# Run development server
# [Command to be defined]
```

### Testing
```bash
# Run tests
# [Command to be defined]

# Run with coverage
# [Command to be defined]
```

### Building
```bash
# Build for production
# [Command to be defined]
```

---

## Audio Processing Considerations

### Key Features to Implement
- Waveform visualization
- Audio file I/O (WAV, MP3, FLAC, etc.)
- Signal processing (FFT, filters, effects)
- Real-time audio processing capabilities
- Export/render functionality

### Performance Requirements
- Efficient memory management for large audio files
- Low-latency processing for real-time features
- Multi-threading for heavy computations
- Optimize DSP algorithms

### Audio Formats Support
- Common formats: WAV, MP3, FLAC, OGG
- Sample rates: 44.1kHz, 48kHz, 96kHz, 192kHz
- Bit depths: 16-bit, 24-bit, 32-bit float

---

## Dependencies Management

### Principles
- Keep dependencies minimal and well-maintained
- Regularly update dependencies for security patches
- Document why each dependency is needed
- Use lock files to ensure reproducible builds

### Categories
- **Audio Processing:** Core audio manipulation libraries
- **UI Framework:** User interface components
- **Testing:** Testing frameworks and utilities
- **Build Tools:** Bundlers, transpilers, compilers
- **Development:** Linters, formatters, type checkers

---

## Security Considerations

- Validate all user inputs
- Sanitize file paths to prevent directory traversal
- Limit file sizes to prevent memory exhaustion
- Handle audio file parsing errors gracefully
- Keep dependencies updated for security patches

---

## Documentation Standards

- Maintain up-to-date README.md with setup instructions
- Document public APIs and functions
- Provide usage examples
- Include architecture diagrams where helpful
- Keep CHANGELOG.md for version history

---

## Repository Information

**Current Branch:** `claude/create-claude-md-01D8Jxrp2S6m6qdgHQJExck5`
**Repository Owner:** kimseho-2025
**Contact:** jealive@naver.com

---

## Next Steps for Project Setup

1. [ ] Define technology stack and architecture
2. [ ] Create .gitignore file
3. [ ] Initialize package manager (npm/pip/cargo/etc.)
4. [ ] Set up project directory structure
5. [ ] Configure linting and formatting tools
6. [ ] Set up testing framework
7. [ ] Implement core audio processing modules
8. [ ] Create UI components
9. [ ] Add comprehensive tests
10. [ ] Set up CI/CD pipeline
11. [ ] Write user documentation

---

## Notes for AI Assistants (Claude)

When working on this project:
- This is version 5.1 (Debugged), implying there were previous versions
- Focus on stability and bug-free implementation
- Pay special attention to edge cases in audio processing
- Ensure proper error handling for file I/O operations
- Consider cross-platform compatibility
- Maintain backward compatibility where possible
- Always test audio processing with various file formats and sample rates

---

**Last Updated:** 2025-11-16
**Version:** 1.0.0 (Initial CLAUDE.md creation)
