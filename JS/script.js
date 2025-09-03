class EstoqueManager {
  constructor() {
    this.produtos = JSON.parse(localStorage.getItem("estoque")) || []
    this.init()
  }

  init() {
    this.bindEvents()
    this.renderProdutos()
    this.updateStats()
  }

  bindEvents() {
    document.getElementById("produtoForm").addEventListener("submit", (e) => {
      e.preventDefault()
      this.adicionarProduto()
    })

    document.getElementById("editForm").addEventListener("submit", (e) => {
      e.preventDefault()
      this.salvarEdicao()
    })

    document.getElementById("searchInput").addEventListener("input", (e) => {
      this.filtrarProdutos(e.target.value)
    })

    document.querySelector(".close").addEventListener("click", () => {
      this.fecharModal()
    })

    window.addEventListener("click", (e) => {
      if (e.target === document.getElementById("editModal")) {
        this.fecharModal()
      }
    })
  }

  adicionarProduto() {
    const produto = {
      id: Date.now(),
      nome: document.getElementById("nome").value,
      categoria: document.getElementById("categoria").value,
      quantidade: Number.parseInt(document.getElementById("quantidade").value),
      precoCompra: Number.parseFloat(document.getElementById("precoCompra").value),
      precoVenda: Number.parseFloat(document.getElementById("precoVenda").value),
      estoqueMinimo: Number.parseInt(document.getElementById("estoqueMinimo").value),
      dataCadastro: new Date().toLocaleDateString("pt-BR"),
    }

    this.produtos.push(produto)
    this.salvarDados()
    this.renderProdutos()
    this.updateStats()
    this.limparFormulario()
    this.showAlert("Produto adicionado com sucesso! 🎉", "success")
  }

  editarProduto(id) {
    const produto = this.produtos.find((p) => p.id === id)
    if (produto) {
      document.getElementById("editId").value = produto.id
      document.getElementById("editNome").value = produto.nome
      document.getElementById("editCategoria").value = produto.categoria
      document.getElementById("editQuantidade").value = produto.quantidade
      document.getElementById("editPrecoCompra").value = produto.precoCompra
      document.getElementById("editPrecoVenda").value = produto.precoVenda
      document.getElementById("editEstoqueMinimo").value = produto.estoqueMinimo

      document.getElementById("editModal").style.display = "block"
    }
  }

  salvarEdicao() {
    const id = Number.parseInt(document.getElementById("editId").value)
    const index = this.produtos.findIndex((p) => p.id === id)

    if (index !== -1) {
      this.produtos[index] = {
        ...this.produtos[index],
        nome: document.getElementById("editNome").value,
        categoria: document.getElementById("editCategoria").value,
        quantidade: Number.parseInt(document.getElementById("editQuantidade").value),
        precoCompra: Number.parseFloat(document.getElementById("editPrecoCompra").value),
        precoVenda: Number.parseFloat(document.getElementById("editPrecoVenda").value),
        estoqueMinimo: Number.parseInt(document.getElementById("editEstoqueMinimo").value),
      }

      this.salvarDados()
      this.renderProdutos()
      this.updateStats()
      this.fecharModal()
      this.showAlert("Produto atualizado com sucesso! ✅", "success")
    }
  }

  removerProduto(id) {
    if (confirm("Tem certeza que deseja remover este produto? 🗑️")) {
      this.produtos = this.produtos.filter((p) => p.id !== id)
      this.salvarDados()
      this.renderProdutos()
      this.updateStats()
      this.showAlert("Produto removido com sucesso! 🗑️", "success")
    }
  }

  ajustarEstoque(id, operacao) {
    const produto = this.produtos.find((p) => p.id === id)
    if (produto) {
      const quantidade = Number.parseInt(prompt(`Digite a quantidade para ${operacao}:`))
      if (quantidade && quantidade > 0) {
        if (operacao === "adicionar") {
          produto.quantidade += quantidade
          this.showAlert(`${quantidade} unidades adicionadas! ➕`, "success")
        } else if (operacao === "remover") {
          if (produto.quantidade >= quantidade) {
            produto.quantidade -= quantidade
            this.showAlert(`${quantidade} unidades removidas! ➖`, "success")
          } else {
            this.showAlert("Quantidade insuficiente em estoque! ❌", "error")
            return
          }
        }
        this.salvarDados()
        this.renderProdutos()
        this.updateStats()
      }
    }
  }

  filtrarProdutos(termo) {
    const produtosFiltrados = this.produtos.filter(
      (produto) =>
        produto.nome.toLowerCase().includes(termo.toLowerCase()) ||
        produto.categoria.toLowerCase().includes(termo.toLowerCase()),
    )
    this.renderProdutos(produtosFiltrados)
  }

  renderProdutos(produtosParaRender = this.produtos) {
    const tbody = document.getElementById("produtosTableBody")

    if (produtosParaRender.length === 0) {
      tbody.innerHTML = `
                <tr>
                    <td colspan="8" style="text-align: center; padding: 40px; color: #666;">
                        ${
                          this.produtos.length === 0
                            ? "Nenhum produto cadastrado ainda. Adicione seu primeiro produto acima! 📝"
                            : "Nenhum produto encontrado com esse termo de busca. 🔍"
                        }
                    </td>
                </tr>
            `
      return
    }

    tbody.innerHTML = produtosParaRender
      .map((produto) => {
        const lucroUnitario = produto.precoVenda - produto.precoCompra
        const status = this.getStatusEstoque(produto)

        return `
                <tr>
                    <td><strong>${produto.nome}</strong></td>
                    <td>${produto.categoria}</td>
                    <td><strong>${produto.quantidade}</strong></td>
                    <td>R$ ${produto.precoCompra.toFixed(2)}</td>
                    <td>R$ ${produto.precoVenda.toFixed(2)}</td>
                    <td style="color: ${lucroUnitario >= 0 ? "#27ae60" : "#e74c3c"}">
                        R$ ${lucroUnitario.toFixed(2)}
                    </td>
                    <td>
                        <span class="status-badge ${status.class}">${status.text}</span>
                    </td>
                    <td>
                        <div class="actions">
                            <button class="btn btn-warning" onclick="estoque.editarProduto(${produto.id})">
                                ✏️ Editar
                            </button>
                            <button class="btn btn-success" onclick="estoque.ajustarEstoque(${produto.id}, 'adicionar')">
                                ➕ Add
                            </button>
                            <button class="btn btn-warning" onclick="estoque.ajustarEstoque(${produto.id}, 'remover')">
                                ➖ Rem
                            </button>
                            <button class="btn btn-danger" onclick="estoque.removerProduto(${produto.id})">
                                🗑️ Del
                            </button>
                        </div>
                    </td>
                </tr>
            `
      })
      .join("")
  }

  getStatusEstoque(produto) {
    if (produto.quantidade === 0) {
      return { class: "status-baixo", text: "SEM ESTOQUE" }
    } else if (produto.quantidade <= produto.estoqueMinimo) {
      return { class: "status-baixo", text: "BAIXO" }
    } else if (produto.quantidade <= produto.estoqueMinimo * 2) {
      return { class: "status-medio", text: "MÉDIO" }
    } else {
      return { class: "status-ok", text: "OK" }
    }
  }

  updateStats() {
    const totalProdutos = this.produtos.length
    const valorTotal = this.produtos.reduce((total, produto) => total + produto.precoCompra * produto.quantidade, 0)
    const lucroTotal = this.produtos.reduce(
      (total, produto) => total + (produto.precoVenda - produto.precoCompra) * produto.quantidade,
      0,
    )
    const baixoEstoque = this.produtos.filter((produto) => produto.quantidade <= produto.estoqueMinimo).length

    document.getElementById("totalProdutos").textContent = totalProdutos
    document.getElementById("valorTotal").textContent = `R$ ${valorTotal.toFixed(2)}`
    document.getElementById("lucroTotal").textContent = `R$ ${lucroTotal.toFixed(2)}`
    document.getElementById("baixoEstoque").textContent = baixoEstoque
  }

  limparFormulario() {
    document.getElementById("produtoForm").reset()
  }

  fecharModal() {
    document.getElementById("editModal").style.display = "none"
  }

  salvarDados() {
    localStorage.setItem("estoque", JSON.stringify(this.produtos))
  }

  showAlert(message, type) {
    const alertContainer = document.getElementById("alertContainer")
    const alertClass = type === "success" ? "alert-success" : "alert-error"

    alertContainer.innerHTML = `
            <div class="alert ${alertClass}">
                ${message}
            </div>
        `

    setTimeout(() => {
      alertContainer.innerHTML = ""
    }, 3000)
  }

  // Método para exportar dados
  exportarDados() {
    const dataStr = JSON.stringify(this.produtos, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = "estoque_backup.json"
    link.click()
  }

  // Método para importar dados
  importarDados(event) {
    const file = event.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const dados = JSON.parse(e.target.result)
          this.produtos = dados
          this.salvarDados()
          this.renderProdutos()
          this.updateStats()
          this.showAlert("Dados importados com sucesso! 📥", "success")
        } catch (error) {
          this.showAlert("Erro ao importar dados! Arquivo inválido. ❌", "error")
        }
      }
      reader.readAsText(file)
    }
  }
}

// Inicializar o sistema
const estoque = new EstoqueManager()

// Adicionar funcionalidades extras no console para desenvolvedores
console.log("🏪 Sistema de Estoque carregado!")
console.log("💡 Dicas:")
console.log("- estoque.exportarDados() - Exporta backup dos dados")
console.log("- Todos os dados são salvos automaticamente no navegador")
