variable "ssh_public_key" {
  type        = string
  default     = null
  description = "Conteúdo da chave pública (usado no CI/CD)"
}

variable "ssh_public_key_path" {
  type        = string
  default     = null
  description = "Caminho da chave pública (usado localmente)"
}

locals {
  ssh_public_key = (
    var.ssh_public_key != null
    ? var.ssh_public_key
    : file(pathexpand(var.ssh_public_key_path))
  )
}

variable "vm_size" {
  type        = string
  default     = "Standard_B2as_v2"
  description = "Tamanho da VM do Worker (TIG). O script apply-com-fallback.ps1 troca este valor se faltar capacidade na região."
}

variable "key_vault_name" {
  type        = string
  default     = "kv-g6-projeto-2026"
  description = "Key Vault da base (criado em g6-infra/base-azure)."
}

variable "key_vault_rg" {
  type        = string
  default     = "rg-g6-base"
  description = "Resource group do Key Vault."
}

# Credenciais da AWS (Learner Lab) para o datasource Athena do Grafana.
# No CI vêm dos secrets AWS_* do g6-infra; localmente ficam vazias.
variable "aws_access_key_id" {
  type      = string
  default   = ""
  sensitive = true
}

variable "aws_secret_access_key" {
  type      = string
  default   = ""
  sensitive = true
}

variable "aws_session_token" {
  type      = string
  default   = ""
  sensitive = true
}