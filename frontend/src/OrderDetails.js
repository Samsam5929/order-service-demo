// frontend/src/OrderDetails.js
import React from 'react';
import {
  Grid, Card, CardContent, Typography, List, ListItem, Divider, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Box
} from '@mui/material';

import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import PaymentOutlinedIcon from '@mui/icons-material/PaymentOutlined';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';


const DetailItem = ({ label, value }) => (
  <ListItem disablePadding sx={{ py: 1 }}>
    <Box sx={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      width: '100%'
    }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography 
        variant="body2" 
        sx={{ 
          fontWeight: 500, 
          textAlign: 'right', 
          pl: 2 
        }}
      >
        {value || 'N/A'}
      </Typography>
    </Box>
  </ListItem>
);

const CardHeader = ({ icon, title }) => (
  <Box display="flex" alignItems="center" mb={2}>
    {icon}
    <Typography variant="h6" component="div" sx={{ ml: 1.5 }}>
      {title}
    </Typography>
  </Box>
);

const OrderDetails = ({ data }) => {
  const formatDate = (timestamp) => new Date(timestamp * 1000).toLocaleString('ru-RU');

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <CardHeader icon={<InfoOutlinedIcon color="primary" />} title="Общая информация" />
            <List dense>
              <DetailItem label="Order UID" value={data.order_uid} />
              <Divider component="li" />
              <DetailItem label="Track Number" value={data.track_number} />
              <Divider component="li" />
              <DetailItem label="Entry" value={data.entry} />
              <Divider component="li" />
              <DetailItem label="Customer ID" value={data.customer_id} />
              <Divider component="li" />
              <DetailItem label="Delivery Service" value={data.delivery_service} />
              <Divider component="li" />
              <DetailItem label="Дата создания" value={new Date(data.date_created).toLocaleString('ru-RU')} />
            </List>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <CardHeader icon={<LocalShippingOutlinedIcon color="primary" />} title="Информация о доставке" />
            <List dense>
              <DetailItem label="Имя" value={data.delivery.name} />
              <Divider component="li" />
              <DetailItem label="Телефон" value={data.delivery.phone} />
              <Divider component="li" />
              <DetailItem label="Email" value={data.delivery.email} />
              <Divider component="li" />
              <DetailItem label="Город" value={data.delivery.city} />
              <Divider component="li" />
              <DetailItem label="Адрес" value={data.delivery.address} />
              <Divider component="li" />
              <DetailItem label="Индекс" value={data.delivery.zip} />
              <Divider component="li" />
              <DetailItem label="Регион" value={data.delivery.region} />
            </List>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <CardHeader icon={<PaymentOutlinedIcon color="primary" />} title="Платеж" />
            <List dense>
              <DetailItem label="Transaction ID" value={data.payment.transaction} />
              <Divider component="li" />
              <DetailItem label="Валюта" value={data.payment.currency} />
              <Divider component="li" />
              <DetailItem label="Сумма" value={data.payment.amount} />
              <Divider component="li" />
              <DetailItem label="Доставка" value={data.payment.delivery_cost} />
              <Divider component="li" />
              <DetailItem label="Банк" value={data.payment.bank} />
              <Divider component="li" />
              <DetailItem label="Дата платежа" value={formatDate(data.payment.payment_dt)} />
            </List>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12}>
        <Card>
          <CardContent>
            <CardHeader icon={<ShoppingCartOutlinedIcon color="primary" />} title="Состав заказа" />
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ '& th': { fontWeight: 'bold' } }}>
                    <TableCell>Название</TableCell>
                    <TableCell>Бренд</TableCell>
                    <TableCell align="right">Цена</TableCell>
                    <TableCell align="right">Итого</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.items.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>{item.brand}</TableCell>
                      <TableCell align="right">{item.price}</TableCell>
                      <TableCell align="right">{item.total_price}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default OrderDetails;