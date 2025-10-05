import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Search, Star, Phone, MessageCircle, Package, Clock, Pencil, Trash2 } from "lucide-react";
import { useApp, Supplier } from "@/contexts/AppContext";
import { useToast } from "@/hooks/use-toast";

export default function Suppliers() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [deletingSupplier, setDeletingSupplier] = useState<Supplier | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    phone: "",
    wechat: "",
    category: "",
    rating: "4",
    averagePrice: "",
    deliveryTime: "",
    notes: "",
  });

  const { suppliers, addSupplier, updateSupplier, deleteSupplier } = useApp();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.contact || !formData.phone || !formData.category) {
      toast({
        title: "Ошибка",
        description: "Пожалуйста, заполните обязательные поля",
        variant: "destructive",
      });
      return;
    }

    if (editingSupplier) {
      updateSupplier(editingSupplier.id, {
        name: formData.name,
        contact: formData.contact,
        phone: formData.phone,
        wechat: formData.wechat,
        category: formData.category,
        rating: Number(formData.rating),
        averagePrice: Number(formData.averagePrice) || 0,
        deliveryTime: Number(formData.deliveryTime) || 0,
        notes: formData.notes,
      });
      toast({
        title: "Успешно!",
        description: `Поставщик ${formData.name} обновлен`,
      });
    } else {
      addSupplier({
        name: formData.name,
        contact: formData.contact,
        phone: formData.phone,
        wechat: formData.wechat,
        category: formData.category,
        rating: Number(formData.rating),
        averagePrice: Number(formData.averagePrice) || 0,
        deliveryTime: Number(formData.deliveryTime) || 0,
        notes: formData.notes,
      });
      toast({
        title: "Успешно!",
        description: `Поставщик ${formData.name} добавлен`,
      });
    }

    // Reset form
    setFormData({
      name: "",
      contact: "",
      phone: "",
      wechat: "",
      category: "",
      rating: "4",
      averagePrice: "",
      deliveryTime: "",
      notes: "",
    });
    setEditingSupplier(null);
    setIsDialogOpen(false);
  };

  const handleEdit = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setFormData({
      name: supplier.name,
      contact: supplier.contact,
      phone: supplier.phone,
      wechat: supplier.wechat,
      category: supplier.category,
      rating: supplier.rating.toString(),
      averagePrice: supplier.averagePrice.toString(),
      deliveryTime: supplier.deliveryTime.toString(),
      notes: supplier.notes,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = () => {
    if (deletingSupplier) {
      deleteSupplier(deletingSupplier.id);
      toast({
        title: "Удалено",
        description: `Поставщик ${deletingSupplier.name} удален`,
      });
      setDeletingSupplier(null);
    }
  };

  const handleDialogClose = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      setEditingSupplier(null);
      setFormData({
        name: "",
        contact: "",
        phone: "",
        wechat: "",
        category: "",
        rating: "4",
        averagePrice: "",
        deliveryTime: "",
        notes: "",
      });
    }
  };

  const filteredSuppliers = suppliers.filter((supplier) =>
    supplier.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    supplier.contact.toLowerCase().includes(searchQuery.toLowerCase()) ||
    supplier.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getRatingColor = (rating: number) => {
    if (rating >= 4.5) return "text-green-500";
    if (rating >= 4.0) return "text-blue-500";
    if (rating >= 3.5) return "text-yellow-500";
    return "text-orange-500";
  };

  const renderStars = (rating: number) => {
    return Array(5).fill(0).map((_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${i < rating ? "fill-current" : ""} ${getRatingColor(rating)}`}
      />
    ));
  };

  return (
    <div className="h-full overflow-auto">
      <div className="p-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Поставщики</h1>
            <p className="text-muted-foreground mt-2">
              Управление базой поставщиков из Китая
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={handleDialogClose}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Добавить поставщика
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle>{editingSupplier ? "Редактировать поставщика" : "Новый поставщик"}</DialogTitle>
                  <DialogDescription>
                    {editingSupplier ? "Обновите информацию о поставщике" : "Добавьте нового поставщика из Китая"}
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Название компании *</Label>
                      <Input
                        id="name"
                        placeholder="Guangzhou Tools Ltd"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="contact">Контактное лицо *</Label>
                      <Input
                        id="contact"
                        placeholder="Li Wei"
                        value={formData.contact}
                        onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="phone">Телефон *</Label>
                      <Input
                        id="phone"
                        placeholder="+86 20 8888 9999"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="wechat">WeChat</Label>
                      <Input
                        id="wechat"
                        placeholder="wechat_id"
                        value={formData.wechat}
                        onChange={(e) => setFormData({ ...formData, wechat: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="category">Категория товаров *</Label>
                    <Input
                      id="category"
                      placeholder="Электроника, Инструменты, Товары для дома..."
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="rating">Рейтинг (1-5)</Label>
                      <Input
                        id="rating"
                        type="number"
                        min="1"
                        max="5"
                        step="0.5"
                        value={formData.rating}
                        onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="averagePrice">Средняя цена (¥)</Label>
                      <Input
                        id="averagePrice"
                        type="number"
                        placeholder="50000"
                        value={formData.averagePrice}
                        onChange={(e) => setFormData({ ...formData, averagePrice: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="deliveryTime">Срок (дней)</Label>
                      <Input
                        id="deliveryTime"
                        type="number"
                        placeholder="7"
                        value={formData.deliveryTime}
                        onChange={(e) => setFormData({ ...formData, deliveryTime: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="notes">Заметки</Label>
                    <Textarea
                      id="notes"
                      placeholder="Дополнительная информация о поставщике..."
                      rows={3}
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">{editingSupplier ? "Обновить" : "Добавить поставщика"}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <AlertDialog open={!!deletingSupplier} onOpenChange={(open) => !open && setDeletingSupplier(null)}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Удалить поставщика?</AlertDialogTitle>
                <AlertDialogDescription>
                  Вы уверены, что хотите удалить поставщика "{deletingSupplier?.name}"? Это действие нельзя отменить.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Отмена</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                  Удалить
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* Search and Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="md:col-span-4">
            <CardContent className="pt-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Поиск по поставщикам, контактам, категориям..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Всего поставщиков</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{suppliers.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Средний рейтинг</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {suppliers.length > 0 ? (suppliers.reduce((sum, s) => sum + s.rating, 0) / suppliers.length).toFixed(1) : 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Всего заказов</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {suppliers.reduce((sum, s) => sum + s.ordersCount, 0)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Средний срок</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {suppliers.length > 0 ? Math.round(suppliers.reduce((sum, s) => sum + s.deliveryTime, 0) / suppliers.length) : 0} дней
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Suppliers Table */}
        <Card>
          <CardHeader>
            <CardTitle>База поставщиков</CardTitle>
            <CardDescription>
              Все ваши поставщики из Китая
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Компания</TableHead>
                  <TableHead>Контакты</TableHead>
                  <TableHead>Категория</TableHead>
                  <TableHead>Рейтинг</TableHead>
                  <TableHead>Заказов</TableHead>
                  <TableHead>Средняя цена</TableHead>
                  <TableHead>Срок</TableHead>
                  <TableHead className="text-right">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSuppliers.map((supplier) => (
                  <TableRow key={supplier.id} className="hover:bg-accent/50">
                    <TableCell>
                      <div>
                        <div className="font-medium">{supplier.name}</div>
                        <div className="text-sm text-muted-foreground">{supplier.contact}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Phone className="h-3 w-3" />
                          {supplier.phone}
                        </div>
                        {supplier.wechat && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <MessageCircle className="h-3 w-3" />
                            {supplier.wechat}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{supplier.category}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {renderStars(supplier.rating)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 text-muted-foreground" />
                        {supplier.ordersCount}
                      </div>
                    </TableCell>
                    <TableCell>¥{supplier.averagePrice.toLocaleString()}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        {supplier.deliveryTime}д
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(supplier)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeletingSupplier(supplier)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
