#!/usr/bin/env bash
set -euo pipefail

# ? network the compose service expects to already exist.
docker network create development-net || echo "Network 'development-net' already exists, skipping creation."

# ? Inject the default oh-my-zsh config if the host has none yet
if [ ! -f ~/.zshrc ]; then
  cat > ~/.zshrc <<'EOF'
export ZSH="$HOME/.oh-my-zsh"
ZSH_THEME="jnrowe"
plugins=(git vscode zsh-autosuggestions zsh-syntax-highlighting zsh-navigation-tools bun branch)
source $ZSH/oh-my-zsh.sh
zstyle ':omz:update' mode auto
ENABLE_CORRECTION="false"
EOF
fi

touch ~/.zsh_history
mkdir -p ~/.oh-my-zsh/custom
mkdir -p ~/.claude

# ? Local override for this machine only, not versioned. Compose needs the file to exist, so create a default one.
if [ ! -f .devcontainer/docker-compose.local.yml ]; then
  printf '# ? Local override for this machine only (not versioned). Put here what this developer needs on this machine:\n# ? the env vars, the ports, the volumes and the other compose settings of a service.\n# ? Example: publish a port to the host, bound to 127.0.0.1.\nservices:\n  app: {}\n' > .devcontainer/docker-compose.local.yml
fi
