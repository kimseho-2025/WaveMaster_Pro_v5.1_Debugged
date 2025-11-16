# CLAUDE.md

> Project documentation for AI assistants working on WaveMaster Pro v5.1

## Project Overview

**WaveMaster_Pro_v5.1_Debugged** is a debugged version of WaveMaster Pro, focused on audio/signal processing capabilities.

## Tech Stack

### Current Stack
- **Version Control**: Git
- **Development Status**: Initial setup phase

### Planned/Expected Stack
(To be updated as the project develops)
- Language: TBD
- Framework: TBD
- Build Tools: TBD
- Testing Framework: TBD

## Project Structure

```
WaveMaster_Pro_v5.1_Debugged/
├── README.md           # Project overview
├── CLAUDE.md          # This file - AI assistant documentation
└── .git/              # Git repository
```

### Directory Guidelines
(To be established as project grows)

```
src/                   # Source code
tests/                 # Test files
docs/                  # Documentation
config/                # Configuration files
scripts/               # Build and utility scripts
```

## Coding Conventions

### General Principles
- Write clean, readable, and maintainable code
- Follow DRY (Don't Repeat Yourself) principle
- Use meaningful variable and function names
- Comment complex logic and algorithms
- Keep functions focused and single-purpose

### Naming Conventions
(To be defined based on chosen language)

**General Guidelines:**
- Use descriptive names that convey purpose
- Avoid abbreviations unless widely understood
- Be consistent across the codebase

### Code Style
- Maintain consistent indentation
- Use consistent quote styles
- Follow language-specific best practices
- Keep line length reasonable (80-120 characters)

### Documentation
- Document public APIs and interfaces
- Include usage examples for complex features
- Keep README.md up to date
- Document breaking changes in commit messages

## Git Workflow

### Branch Strategy
- **Main Branch**: `main` - stable production code
- **Development Branch**: `claude/create-claude-md-01XbM7QMNk1s6t3ybnGuPCb6` - current working branch
- **Feature Branches**: `claude/*` - feature development

### Commit Message Format
```
<type>: <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Example:**
```
feat: add audio waveform visualization component

Implement real-time waveform rendering using canvas API
with zoom and pan capabilities

Closes #123
```

### Commit Guidelines
- Write clear, descriptive commit messages
- Keep commits atomic and focused
- Reference issue numbers when applicable
- Don't commit sensitive data or credentials

## Important Settings

### Git Configuration
- **Default Branch**: `main`
- **Current Working Branch**: `claude/create-claude-md-01XbM7QMNk1s6t3ybnGuPCb6`
- **Push Strategy**: Always use `git push -u origin <branch-name>`
- **Branch Naming**: Feature branches must start with `claude/`

### Development Environment
(To be configured)

### Build Configuration
(To be established)

### Testing Configuration
(To be established)

## Development Guidelines

### Before Starting Work
1. Pull latest changes from the appropriate branch
2. Create a new feature branch if needed (following `claude/*` naming)
3. Review existing code and documentation
4. Understand the debugging history (v5.1 is a debugged version)

### During Development
1. Write tests for new features
2. Keep commits small and logical
3. Update documentation as you code
4. Follow established patterns in the codebase
5. Test thoroughly before committing

### Before Committing
1. Run all tests
2. Check code formatting
3. Review your changes
4. Update relevant documentation
5. Write a clear commit message

### Code Review Checklist
- Code follows project conventions
- Tests are included and passing
- Documentation is updated
- No sensitive data included
- Error handling is appropriate
- Performance considerations addressed

## Architecture Decisions

### Design Patterns
(To be documented as they emerge)

### Key Principles
- Separation of concerns
- Modularity and reusability
- Performance optimization
- Error handling and logging
- Security best practices

## Dependencies Management

### Adding Dependencies
1. Evaluate necessity and alternatives
2. Check license compatibility
3. Assess maintenance status
4. Consider bundle size impact
5. Document why the dependency is needed

### Updating Dependencies
- Keep dependencies up to date
- Test thoroughly after updates
- Document breaking changes
- Consider security advisories

## Testing Strategy

### Testing Levels
- **Unit Tests**: Test individual components
- **Integration Tests**: Test component interactions
- **End-to-End Tests**: Test complete workflows
- **Performance Tests**: Ensure acceptable performance

### Testing Guidelines
- Aim for high test coverage
- Test edge cases and error conditions
- Keep tests maintainable
- Use descriptive test names
- Mock external dependencies

## Debugging Notes

### Version History Context
This is version 5.1 and specifically a "Debugged" release, which suggests:
- Previous versions had issues that were resolved
- Focus on stability and bug fixes
- Careful attention to error handling
- Thorough testing requirements

### Common Issues to Watch For
(To be documented as debugging progresses)

## Performance Considerations

### Optimization Guidelines
- Profile before optimizing
- Focus on actual bottlenecks
- Document performance-critical code
- Maintain benchmark results

## Security Considerations

### Security Checklist
- Never commit secrets or credentials
- Validate all inputs
- Handle errors securely
- Keep dependencies updated
- Follow security best practices for the stack

### Sensitive Data
- Use environment variables for secrets
- Add sensitive files to `.gitignore`
- Never log sensitive information
- Use secure communication protocols

## Resources

### Documentation Links
(To be added as project develops)

### Useful Commands
```bash
# Push to remote branch
git push -u origin <branch-name>

# Fetch specific branch
git fetch origin <branch-name>

# Pull specific branch
git pull origin <branch-name>
```

## Notes for AI Assistants

### Working on This Project
- Always work on the designated feature branch
- Use `git push -u origin <branch-name>` for pushing
- Branch names must start with `claude/`
- Commit messages should be clear and descriptive
- Update this CLAUDE.md file as the project evolves

### Network Retry Strategy
For git operations, if network failures occur:
- Retry up to 4 times with exponential backoff
- Backoff intervals: 2s, 4s, 8s, 16s

### Current Development Focus
- Project is in initial setup phase
- Tech stack to be determined
- Structure and conventions being established
- Documentation being created

---

**Last Updated**: 2025-11-16
**Project Version**: 5.1 (Debugged)
**Documentation Version**: 1.0
