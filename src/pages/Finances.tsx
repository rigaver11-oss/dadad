import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TrendingUp, TrendingDown, DollarSign, Wallet, PiggyBank, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export default function Finances() {
  const { orders, settings } = useApp();

  // Расчет финансовой статистики
  const totalRevenue = orders.reduce((sum, o) => sum + o.value, 0);
  const totalExpenses = orders.reduce((sum, o) => {
    const supplierCostRub = o.supplierCost * o.exchangeRate;
    return sum + supplierCostRub + o.deliveryCost + o.customsCost;
  }, 0);
  const totalProfit = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : 0;

  // Статистика по оплатам
  const paidOrders = orders.filter(o => o.paymentStatus === "Оплачен полностью").length;
  const partiallyPaidOrders = orders.filter(o => o.paymentStatus === "Предоплата 50%").length;
  const unpaidOrders = orders.filter(o => o.paymentStatus === "Не оплачен").length;

  // Доходы от оплаченных заказов
  const receivedRevenue = orders
    .filter(o => o.paymentStatus === "Оплачен полностью")
    .reduce((sum, o) => sum + o.value, 0);

  const partialRevenue = orders
    .filter(o => o.paymentStatus === "Предоплата 50%")
    .reduce((sum, o) => sum + (o.value * 0.5), 0);

  const pendingRevenue = totalRevenue - receivedRevenue - partialRevenue;

  // График доходов по месяцам
  const monthlyData = orders.reduce((acc: any[], order) => {
    const month = new Date(order.date).toLocaleDateString('ru-RU', { month: 'short', year: '2-digit' });
    const existing = acc.find(item => item.month === month);
    const supplierCostRub = order.supplierCost * order.exchangeRate;
    const expenses = supplierCostRub + order.deliveryCost + order.customsCost;

    if (existing) {
      existing.доход += order.value;
      existing.расход += expenses;
      existing.прибыль += (order.value - expenses);
    } else {
      acc.push({
        month,
        доход: order.value,
        расход: expenses,
        прибыль: order.value - expenses,
      });
    }
    return acc;
  }, []);

  // Данные для круговой диаграммы расходов
  const expensesData = [
    { name: "Поставщики (¥)", value: orders.reduce((sum, o) => sum + (o.supplierCost * o.exchangeRate), 0) },
    { name: "Доставка", value: orders.reduce((sum, o) => sum + o.deliveryCost, 0) },
    { name: "Таможня", value: orders.reduce((sum, o) => sum + o.customsCost, 0) },
  ];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b'];

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "Оплачен полностью":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "Предоплата 50%":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "Не оплачен":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  return (
    <div className="h-full overflow-auto">
      <div className="p-8 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Финансы</h1>
          <p className="text-muted-foreground mt-2">
            Управление финансами и анализ прибыльности
          </p>
        </div>

        {/* Main Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Общий доход</CardTitle>
              <DollarSign className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₽{(totalRevenue / 1000).toFixed(0)}K</div>
              <div className="flex items-center text-xs text-muted-foreground mt-1">
                <TrendingUp className="mr-1 h-3 w-3 text-green-500" />
                <span className="text-green-500">От всех заказов</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Расходы</CardTitle>
              <ArrowDownRight className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₽{(totalExpenses / 1000).toFixed(0)}K</div>
              <div className="flex items-center text-xs text-muted-foreground mt-1">
                <TrendingDown className="mr-1 h-3 w-3 text-red-500" />
                <span className="text-red-500">Все затраты</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Чистая прибыль</CardTitle>
              <PiggyBank className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₽{(totalProfit / 1000).toFixed(0)}K</div>
              <div className="flex items-center text-xs text-muted-foreground mt-1">
                <span className="text-purple-500">Маржа: {profitMargin}%</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Получено</CardTitle>
              <Wallet className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₽{((receivedRevenue + partialRevenue) / 1000).toFixed(0)}K</div>
              <div className="flex items-center text-xs text-muted-foreground mt-1">
                <span className="text-blue-500">Ожидается: ₽{(pendingRevenue / 1000).toFixed(0)}K</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Payment Status */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Оплачено полностью</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500">{paidOrders}</div>
              <p className="text-xs text-muted-foreground mt-1">₽{(receivedRevenue / 1000).toFixed(0)}K получено</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Предоплата</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-500">{partiallyPaidOrders}</div>
              <p className="text-xs text-muted-foreground mt-1">₽{(partialRevenue / 1000).toFixed(0)}K получено</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Не оплачено</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-500">{unpaidOrders}</div>
              <p className="text-xs text-muted-foreground mt-1">₽{(pendingRevenue / 1000).toFixed(0)}K ожидается</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Monthly Revenue Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Доходы и расходы по месяцам</CardTitle>
              <CardDescription>Динамика финансовых показателей</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value: number) => `₽${value.toLocaleString()}`} />
                  <Legend />
                  <Bar dataKey="доход" fill="#10b981" />
                  <Bar dataKey="расход" fill="#ef4444" />
                  <Bar dataKey="прибыль" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Expenses Pie Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Структура расходов</CardTitle>
              <CardDescription>Распределение затрат по категориям</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={expensesData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {expensesData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `₽${value.toLocaleString()}`} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Orders Financial Details */}
        <Card>
          <CardHeader>
            <CardTitle>Финансы по заказам</CardTitle>
            <CardDescription>Детальная информация по каждому заказу</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Заказ</TableHead>
                  <TableHead>Клиент</TableHead>
                  <TableHead>Статус оплаты</TableHead>
                  <TableHead className="text-right">Поставщик (¥)</TableHead>
                  <TableHead className="text-right">Доставка</TableHead>
                  <TableHead className="text-right">Таможня</TableHead>
                  <TableHead className="text-right">Клиенту</TableHead>
                  <TableHead className="text-right">Прибыль</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => {
                  const supplierCostRub = order.supplierCost * order.exchangeRate;
                  const totalExpense = supplierCostRub + order.deliveryCost + order.customsCost;
                  const profit = order.value - totalExpense;

                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono font-semibold">{order.id}</TableCell>
                      <TableCell>{order.client}</TableCell>
                      <TableCell>
                        <Badge className={getPaymentStatusColor(order.paymentStatus)} variant="outline">
                          {order.paymentStatus}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        ¥{order.supplierCost.toLocaleString()}
                        <span className="text-xs block">₽{supplierCostRub.toLocaleString()}</span>
                      </TableCell>
                      <TableCell className="text-right">₽{order.deliveryCost.toLocaleString()}</TableCell>
                      <TableCell className="text-right">₽{order.customsCost.toLocaleString()}</TableCell>
                      <TableCell className="text-right font-semibold">₽{order.value.toLocaleString()}</TableCell>
                      <TableCell className="text-right">
                        <span className={profit > 0 ? "text-green-500 font-semibold" : "text-red-500 font-semibold"}>
                          {profit > 0 ? "+" : ""}₽{profit.toLocaleString()}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Settings Info */}
        <Card>
          <CardHeader>
            <CardTitle>Настройки</CardTitle>
            <CardDescription>Текущие курсы и наценки</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex items-center justify-between p-4 rounded-lg border">
                <div>
                  <div className="text-sm text-muted-foreground">Курс юаня</div>
                  <div className="text-2xl font-bold mt-1">1¥ = {settings.exchangeRate}₽</div>
                </div>
                <ArrowUpRight className="h-8 w-8 text-blue-500" />
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg border">
                <div>
                  <div className="text-sm text-muted-foreground">Наценка менеджера</div>
                  <div className="text-2xl font-bold mt-1">{settings.managerMarkup}%</div>
                </div>
                <TrendingUp className="h-8 w-8 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
