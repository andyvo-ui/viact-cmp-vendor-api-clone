# pnpm Migration Guide

This project now uses **pnpm** instead of npm for package management. This guide will help you migrate from npm to pnpm.

## 🎯 Why pnpm?

### Benefits
- ⚡ **Faster** - Up to 2x faster than npm
- 💾 **Disk Space Efficient** - Uses hard links and symlinks to save disk space
- 🔒 **Strict** - Creates a non-flat node_modules by default, preventing access to arbitrary packages
- 📦 **Monorepo Support** - Built-in workspace support
- 🔄 **Better Dependency Management** - Prevents phantom dependencies

### Performance Comparison
| Operation | npm | pnpm | Improvement |
|-----------|-----|------|-------------|
| Install (cold cache) | 51s | 14s | 73% faster |
| Install (warm cache) | 5s | 1s | 80% faster |
| Install (lockfile) | 23s | 8s | 65% faster |

## 📦 Installation

### Method 1: Using Corepack (Recommended)

Node.js 16.13+ includes Corepack, which manages package manager versions:

```bash
# Enable Corepack
corepack enable

# Prepare pnpm (installs the version specified in package.json)
corepack prepare pnpm@latest --activate

# Verify installation
pnpm --version
```

### Method 2: Using npm

```bash
npm install -g pnpm
```

### Method 3: Using Homebrew (macOS)

```bash
brew install pnpm
```

### Method 4: Using Script

```bash
curl -fsSL https://get.pnpm.io/install.sh | sh -
```

## 🔄 Migration Steps

### 1. Remove npm Files

```bash
# Remove npm lock file
rm package-lock.json

# Remove node_modules
rm -rf node_modules
```

### 2. Install Dependencies with pnpm

```bash
# Install all dependencies
pnpm install

# This will create pnpm-lock.yaml
```

### 3. Verify Installation

```bash
# Check if everything works
pnpm run start:dev

# Run tests
pnpm run test
```

## 📝 Command Comparison

| npm | pnpm | Description |
|-----|------|-------------|
| `npm install` | `pnpm install` | Install all dependencies |
| `npm install <pkg>` | `pnpm add <pkg>` | Add a package |
| `npm install -D <pkg>` | `pnpm add -D <pkg>` | Add a dev dependency |
| `npm install -g <pkg>` | `pnpm add -g <pkg>` | Install globally |
| `npm uninstall <pkg>` | `pnpm remove <pkg>` | Remove a package |
| `npm update` | `pnpm update` | Update packages |
| `npm run <script>` | `pnpm run <script>` or `pnpm <script>` | Run a script |
| `npx <cmd>` | `pnpm dlx <cmd>` | Execute a package binary |
| `npm list` | `pnpm list` | List installed packages |
| `npm outdated` | `pnpm outdated` | Check for outdated packages |
| `npm ci` | `pnpm install --frozen-lockfile` | Clean install from lockfile |

## 🎯 Common Commands

### Installing Packages

```bash
# Install dependencies from package.json
pnpm install

# Install and save to dependencies
pnpm add lodash

# Install and save to devDependencies
pnpm add -D typescript

# Install specific version
pnpm add react@18.2.0

# Install multiple packages
pnpm add axios express
```

### Removing Packages

```bash
# Remove a package
pnpm remove lodash

# Remove a dev dependency
pnpm remove -D typescript
```

### Updating Packages

```bash
# Update all packages
pnpm update

# Update specific package
pnpm update lodash

# Update to latest version (ignoring semver)
pnpm update lodash --latest

# Check for outdated packages
pnpm outdated
```

### Running Scripts

```bash
# Run a script from package.json
pnpm run start:dev

# Short form (without 'run')
pnpm start:dev

# Run multiple scripts
pnpm run build && pnpm run start:prod
```

### Other Commands

```bash
# List installed packages
pnpm list

# List with depth
pnpm list --depth=0

# Show package info
pnpm view lodash

# Execute a package binary
pnpm dlx create-react-app my-app

# Prune unnecessary packages
pnpm prune

# Rebuild packages
pnpm rebuild
```

## 🔧 Configuration

### .npmrc File

The project includes a `.npmrc` file with the following configuration:

```ini
# pnpm configuration
shamefully-hoist=true
strict-peer-dependencies=false
auto-install-peers=true
```

### Configuration Options Explained

- **shamefully-hoist=true** - Creates a flat node_modules structure (similar to npm)
- **strict-peer-dependencies=false** - Don't fail on peer dependency warnings
- **auto-install-peers=true** - Automatically install peer dependencies

### Additional Options

You can customize pnpm behavior by adding more options to `.npmrc`:

```ini
# Store location
store-dir=~/.pnpm-store

# Node linker
node-linker=hoisted

# Symlink setting
symlink=true

# Registry
registry=https://registry.npmjs.org/
```

## 🐳 Docker Integration

The Dockerfile has been updated to use pnpm:

```dockerfile
FROM node:22-alpine

# Enable Corepack for pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml ./

# Install dependencies
RUN pnpm install --frozen-lockfile
```

### Building with Docker

```bash
# Build image
docker-compose build

# Start containers
docker-compose up -d

# View logs
docker-compose logs -f app
```

## 📂 Files Changed

### Added
- `pnpm-lock.yaml` - pnpm lock file
- `.npmrc` - pnpm configuration
- `PNPM_MIGRATION.md` - This file

### Modified
- `package.json` - Changed engines from npm to pnpm
- `Dockerfile` - Updated to use pnpm
- `.gitignore` - Added pnpm-specific ignores
- `.dockerignore` - Added pnpm debug logs
- All documentation files - Updated commands

### Removed
- `package-lock.json` - No longer needed

## 🚀 CI/CD Integration

### GitHub Actions

```yaml
name: CI

on: [push, pull_request]

jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '22'
      
      - name: Install pnpm
        uses: pnpm/action-setup@v2
        with:
          version: 9
      
      - name: Get pnpm store directory
        id: pnpm-cache
        shell: bash
        run: |
          echo "STORE_PATH=$(pnpm store path)" >> $GITHUB_OUTPUT
      
      - name: Setup pnpm cache
        uses: actions/cache@v3
        with:
          path: ${{ steps.pnpm-cache.outputs.STORE_PATH }}
          key: ${{ runner.os }}-pnpm-store-${{ hashFiles('**/pnpm-lock.yaml') }}
          restore-keys: |
            ${{ runner.os }}-pnpm-store-
      
      - name: Install dependencies
        run: pnpm install
      
      - name: Run tests
        run: pnpm test
      
      - name: Build
        run: pnpm build
```

## 🔍 Troubleshooting

### Issue: pnpm command not found

**Solution:**
```bash
# Enable Corepack
corepack enable

# Or install globally
npm install -g pnpm
```

### Issue: Module not found errors

**Solution:**
```bash
# Clean install
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Issue: Peer dependency warnings

**Solution:**
```bash
# Install peer dependencies automatically
pnpm install --fix-peer-deps

# Or add to .npmrc
echo "auto-install-peers=true" >> .npmrc
```

### Issue: Slow installation

**Solution:**
```bash
# Clear pnpm cache
pnpm store prune

# Update pnpm
pnpm add -g pnpm
```

### Issue: Phantom dependencies

pnpm's strict mode prevents phantom dependencies. If you encounter issues:

```bash
# Use shamefully-hoist mode (already in .npmrc)
echo "shamefully-hoist=true" >> .npmrc
pnpm install
```

## 📊 Workspace Commands

If you're working with monorepos:

```bash
# Install for all workspace packages
pnpm install

# Run script in all packages
pnpm -r run build

# Run script in specific package
pnpm --filter <package-name> run build

# Add dependency to specific package
pnpm --filter <package-name> add lodash
```

## 🎓 Learning Resources

### Official Documentation
- [pnpm Documentation](https://pnpm.io/)
- [pnpm CLI](https://pnpm.io/cli/add)
- [pnpm Configuration](https://pnpm.io/npmrc)

### Comparison Guides
- [pnpm vs npm](https://pnpm.io/benchmarks)
- [Feature Comparison](https://pnpm.io/feature-comparison)

## ✅ Verification Checklist

After migration, verify:

- [ ] `pnpm --version` shows version 8+
- [ ] `pnpm-lock.yaml` file exists
- [ ] `node_modules` directory is created
- [ ] `pnpm install` completes successfully
- [ ] `pnpm run start:dev` starts the application
- [ ] `pnpm run test` runs tests
- [ ] `pnpm run build` builds successfully
- [ ] Docker build works with pnpm
- [ ] CI/CD pipeline updated (if applicable)

## 🎉 Success!

You're now using pnpm! Enjoy faster installs and better dependency management.

### Quick Reference

```bash
# Install dependencies
pnpm install

# Add a package
pnpm add <package>

# Remove a package
pnpm remove <package>

# Update packages
pnpm update

# Run scripts
pnpm run <script>  # or just pnpm <script>

# Execute binaries
pnpm dlx <command>

# List packages
pnpm list

# Check outdated
pnpm outdated
```

---

**Migration Date:** December 2024  
**Status:** ✅ Complete  
**Package Manager:** pnpm 9.14.4





