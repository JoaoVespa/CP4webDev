"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { ShoppingCart, Search, Leaf, X, Plus, Minus, CreditCard, CheckCircle, AlertCircle } from "lucide-react"

interface Produto {
  id: number
  nome: string
  categoria: string
  preco: number
  imagem: string
  descricao: string
  sustentavel: boolean
  tags: string[]
}

interface ItemCarrinho extends Produto {
  quantidade: number
}

export default function EcoTrendHome() {
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [loading, setLoading] = useState(true)
  const [termoBusca, setTermoBusca] = useState("")
  const [categoriaSelecionada, setCategoriaSelecionada] = useState("todas")
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([])
  const [carrinhoAberto, setCarrinhoAberto] = useState(false)
  const [checkoutAberto, setCheckoutAberto] = useState(false)
  const [processandoCheckout, setProcessandoCheckout] = useState(false)
  const [checkoutStatus, setCheckoutStatus] = useState<"idle" | "success" | "error">("idle")
  const [mensagemCheckout, setMensagemCheckout] = useState("")
  const [dadosCliente, setDadosCliente] = useState({
    nome: "",
    email: "",
    telefone: "",
    endereco: "",
    cidade: "",
    cep: "",
  })

  useEffect(() => {
    const carregarProdutos = async () => {
      setLoading(true)
      try {
        // Simular delay de rede
        await new Promise((resolve) => setTimeout(resolve, 1000))

        const response = await fetch("/produtos.json")
        if (!response.ok) {
          throw new Error("Erro ao carregar produtos")
        }
        const data = await response.json()
        setProdutos(data.produtos)
      } catch (error) {
        console.error("[v0] Erro ao carregar produtos:", error)
      } finally {
        setLoading(false)
      }
    }

    carregarProdutos()
  }, [])

  useEffect(() => {
    const carrinhoSalvo = localStorage.getItem("ecotrend-carrinho")
    if (carrinhoSalvo) {
      try {
        setCarrinho(JSON.parse(carrinhoSalvo))
      } catch (error) {
        console.error("[v0] Erro ao carregar carrinho do localStorage:", error)
      }
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("ecotrend-carrinho", JSON.stringify(carrinho))
  }, [carrinho])

  // Filtrar produtos baseado na busca e categoria
  const produtosFiltrados = produtos.filter((produto) => {
    const correspondeaBusca =
      produto.nome.toLowerCase().includes(termoBusca.toLowerCase()) ||
      produto.descricao.toLowerCase().includes(termoBusca.toLowerCase())
    const correspondeCategoria = categoriaSelecionada === "todas" || produto.categoria === categoriaSelecionada
    return correspondeaBusca && correspondeCategoria
  })

  const categorias = ["todas", "roupas", "cuidados-pessoais", "tecnologia", "casa"]

  const adicionarAoCarrinho = (produto: Produto) => {
    setCarrinho((prev) => {
      const itemExistente = prev.find((item) => item.id === produto.id)
      if (itemExistente) {
        return prev.map((item) => (item.id === produto.id ? { ...item, quantidade: item.quantidade + 1 } : item))
      } else {
        return [...prev, { ...produto, quantidade: 1 }]
      }
    })
    console.log("[v0] Produto adicionado ao carrinho:", produto.nome)
  }

  const removerDoCarrinho = (produtoId: number) => {
    setCarrinho((prev) => prev.filter((item) => item.id !== produtoId))
  }

  const alterarQuantidade = (produtoId: number, novaQuantidade: number) => {
    if (novaQuantidade <= 0) {
      removerDoCarrinho(produtoId)
      return
    }

    setCarrinho((prev) => prev.map((item) => (item.id === produtoId ? { ...item, quantidade: novaQuantidade } : item)))
  }

  const totalCarrinho = carrinho.reduce((total, item) => total + item.preco * item.quantidade, 0)
  const quantidadeTotal = carrinho.reduce((total, item) => total + item.quantidade, 0)

  const processarCheckout = async () => {
    setProcessandoCheckout(true)
    setCheckoutStatus("idle")

    try {
      // Simular validação de dados
      await new Promise((resolve, reject) => {
        setTimeout(() => {
          if (!dadosCliente.nome || !dadosCliente.email || !dadosCliente.endereco) {
            reject(new Error("Por favor, preencha todos os campos obrigatórios"))
          } else {
            resolve(true)
          }
        }, 1000)
      })

      console.log("[v0] Dados validados com sucesso")

      // Simular processamento do pagamento
      await new Promise((resolve, reject) => {
        setTimeout(() => {
          // Simular 90% de chance de sucesso
          if (Math.random() > 0.1) {
            resolve(true)
          } else {
            reject(new Error("Erro no processamento do pagamento. Tente novamente."))
          }
        }, 2000)
      })

      console.log("[v0] Pagamento processado com sucesso")

      // Simular confirmação do pedido
      await new Promise((resolve) => {
        setTimeout(() => {
          resolve(true)
        }, 1000)
      })

      console.log("[v0] Pedido confirmado")

      // Sucesso - limpar carrinho e mostrar mensagem
      setCheckoutStatus("success")
      setMensagemCheckout(`Pedido realizado com sucesso! Total: $${totalCarrinho.toFixed(2)}`)
      setCarrinho([])
      setDadosCliente({
        nome: "",
        email: "",
        telefone: "",
        endereco: "",
        cidade: "",
        cep: "",
      })

      // Fechar checkout após 3 segundos
      setTimeout(() => {
        setCheckoutAberto(false)
        setCarrinhoAberto(false)
        setCheckoutStatus("idle")
      }, 3000)
    } catch (error) {
      console.error("[v0] Erro no checkout:", error)
      setCheckoutStatus("error")
      setMensagemCheckout(error instanceof Error ? error.message : "Erro desconhecido no checkout")
    } finally {
      setProcessandoCheckout(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando produtos sustentáveis...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Leaf className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">EcoTrend</h1>
            </div>
            <div className="flex items-center gap-4">
              <Sheet open={carrinhoAberto} onOpenChange={setCarrinhoAberto}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="relative bg-transparent">
                    <ShoppingCart className="h-4 w-4" />
                    {quantidadeTotal > 0 && (
                      <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                        {quantidadeTotal}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Carrinho de Compras</SheetTitle>
                    <SheetDescription>
                      {quantidadeTotal} {quantidadeTotal === 1 ? "item" : "itens"} no carrinho
                    </SheetDescription>
                  </SheetHeader>
                  <div className="mt-6 space-y-4">
                    {carrinho.length === 0 ? (
                      <p className="text-muted-foreground text-center py-8">Seu carrinho está vazio</p>
                    ) : (
                      <>
                        {carrinho.map((item) => (
                          <div key={item.id} className="flex items-center gap-3 p-3 border rounded-lg">
                            <img
                              src={item.imagem || "/placeholder.svg"}
                              alt={item.nome}
                              className="w-12 h-12 object-cover rounded"
                            />
                            <div className="flex-1">
                              <h4 className="font-medium text-sm">{item.nome}</h4>
                              <p className="text-primary font-semibold">${item.preco}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => alterarQuantidade(item.id, item.quantidade - 1)}
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="w-8 text-center">{item.quantidade}</span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => alterarQuantidade(item.id, item.quantidade + 1)}
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => removerDoCarrinho(item.id)}>
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        ))}
                        <div className="border-t pt-4">
                          <div className="flex justify-between items-center mb-4">
                            <span className="font-semibold">Total:</span>
                            <span className="font-bold text-lg text-primary">${totalCarrinho.toFixed(2)}</span>
                          </div>
                          <Dialog open={checkoutAberto} onOpenChange={setCheckoutAberto}>
                            <DialogTrigger asChild>
                              <Button className="w-full" size="lg">
                                <CreditCard className="h-4 w-4 mr-2" />
                                Finalizar Compra
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-md">
                              <DialogHeader>
                                <DialogTitle>Finalizar Compra</DialogTitle>
                                <DialogDescription>Preencha seus dados para concluir o pedido</DialogDescription>
                              </DialogHeader>

                              {checkoutStatus === "success" ? (
                                <div className="text-center py-6">
                                  <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                                  <h3 className="text-lg font-semibold text-green-700 mb-2">Compra Realizada!</h3>
                                  <p className="text-muted-foreground">{mensagemCheckout}</p>
                                </div>
                              ) : checkoutStatus === "error" ? (
                                <div className="text-center py-6">
                                  <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                                  <h3 className="text-lg font-semibold text-red-700 mb-2">Erro no Checkout</h3>
                                  <p className="text-muted-foreground mb-4">{mensagemCheckout}</p>
                                  <Button onClick={() => setCheckoutStatus("idle")} variant="outline">
                                    Tentar Novamente
                                  </Button>
                                </div>
                              ) : (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <Label htmlFor="nome">Nome *</Label>
                                      <Input
                                        id="nome"
                                        value={dadosCliente.nome}
                                        onChange={(e) => setDadosCliente((prev) => ({ ...prev, nome: e.target.value }))}
                                        placeholder="Seu nome completo"
                                      />
                                    </div>
                                    <div>
                                      <Label htmlFor="email">Email *</Label>
                                      <Input
                                        id="email"
                                        type="email"
                                        value={dadosCliente.email}
                                        onChange={(e) =>
                                          setDadosCliente((prev) => ({ ...prev, email: e.target.value }))
                                        }
                                        placeholder="seu@email.com"
                                      />
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <Label htmlFor="telefone">Telefone</Label>
                                      <Input
                                        id="telefone"
                                        value={dadosCliente.telefone}
                                        onChange={(e) =>
                                          setDadosCliente((prev) => ({ ...prev, telefone: e.target.value }))
                                        }
                                        placeholder="(11) 99999-9999"
                                      />
                                    </div>
                                    <div>
                                      <Label htmlFor="cep">CEP</Label>
                                      <Input
                                        id="cep"
                                        value={dadosCliente.cep}
                                        onChange={(e) => setDadosCliente((prev) => ({ ...prev, cep: e.target.value }))}
                                        placeholder="00000-000"
                                      />
                                    </div>
                                  </div>

                                  <div>
                                    <Label htmlFor="endereco">Endereço *</Label>
                                    <Input
                                      id="endereco"
                                      value={dadosCliente.endereco}
                                      onChange={(e) =>
                                        setDadosCliente((prev) => ({ ...prev, endereco: e.target.value }))
                                      }
                                      placeholder="Rua, número, complemento"
                                    />
                                  </div>

                                  <div>
                                    <Label htmlFor="cidade">Cidade</Label>
                                    <Input
                                      id="cidade"
                                      value={dadosCliente.cidade}
                                      onChange={(e) => setDadosCliente((prev) => ({ ...prev, cidade: e.target.value }))}
                                      placeholder="Sua cidade"
                                    />
                                  </div>

                                  <div className="border-t pt-4">
                                    <div className="flex justify-between items-center mb-4">
                                      <span className="font-semibold">Total do Pedido:</span>
                                      <span className="font-bold text-xl text-primary">
                                        ${totalCarrinho.toFixed(2)}
                                      </span>
                                    </div>

                                    <Button
                                      onClick={processarCheckout}
                                      className="w-full"
                                      size="lg"
                                      disabled={processandoCheckout}
                                    >
                                      {processandoCheckout ? (
                                        <>
                                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                          Processando...
                                        </>
                                      ) : (
                                        <>
                                          <CreditCard className="h-4 w-4 mr-2" />
                                          Confirmar Pedido
                                        </>
                                      )}
                                    </Button>
                                  </div>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                        </div>
                      </>
                    )}
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-card py-12">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-foreground mb-4 text-balance">Vida Sustentável Simplificada</h2>
          <p className="text-lg text-muted-foreground mb-8 text-pretty max-w-2xl mx-auto">
            Descubra produtos ecológicos que ajudam você a viver de forma mais consciente protegendo nosso planeta
          </p>

          {/* Search Bar */}
          <div className="max-w-md mx-auto relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Buscar produtos sustentáveis..."
              value={termoBusca}
              onChange={(e) => setTermoBusca(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </section>

      {/* Category Filter */}
      <section className="py-6 border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap gap-2 justify-center">
            {categorias.map((categoria) => (
              <Button
                key={categoria}
                variant={categoriaSelecionada === categoria ? "default" : "outline"}
                size="sm"
                onClick={() => setCategoriaSelecionada(categoria)}
                className="capitalize"
              >
                {categoria === "todas" ? "Todos os Produtos" : categoria.replace("-", " ")}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {produtosFiltrados.map((produto) => (
              <Card key={produto.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <CardHeader className="p-0">
                  <img
                    src={produto.imagem || "/placeholder.svg"}
                    alt={produto.nome}
                    className="w-full h-48 object-cover"
                  />
                </CardHeader>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <CardTitle className="text-lg">{produto.nome}</CardTitle>
                    {produto.sustentavel && <Leaf className="h-4 w-4 text-primary flex-shrink-0" />}
                  </div>
                  <CardDescription className="mb-3">{produto.descricao}</CardDescription>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {produto.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <div className="text-2xl font-bold text-primary">${produto.preco}</div>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                  <Button onClick={() => adicionarAoCarrinho(produto)} className="w-full">
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Adicionar ao Carrinho
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          {produtosFiltrados.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Nenhum produto encontrado com os critérios selecionados.</p>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Leaf className="h-6 w-6 text-primary" />
            <span className="text-lg font-semibold">EcoTrend</span>
          </div>
          <p className="text-muted-foreground">Tornando a vida sustentável acessível para todos</p>
        </div>
      </footer>
    </div>
  )
}
