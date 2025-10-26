// frontend/src/App.js
import React, { useState } from 'react';
import OrderDetails from './OrderDetails';
import theme from './theme'; 

import {
  Container, TextField, Button, Box, Typography, CircularProgress,
  CssBaseline, ThemeProvider, Paper, Fade
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

function App() {
  const [orderId, setOrderId] = useState('');
  const [orderData, setOrderData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const getOrder = async () => {
    if (!orderId) {
      setError('Пожалуйста, введите ID заказа.');
      setOrderData(null);
      return;
    }
    setLoading(true);
    setError('');
    setOrderData(null);
    try {
      const response = await fetch(`http://localhost:8080/order?id=${orderId}`);
      if (!response.ok) throw new Error(`Заказ с ID ${orderId} не найден.`);
      const data = await response.json();
      setOrderData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter') getOrder();
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Paper sx={{ p: 3, mb: 4, borderRadius: 3 }}>
          <Typography variant="h4" component="h1" gutterBottom align="center">
            Поиск информации о заказе
          </Typography>
          <Box display="flex" justifyContent="center" alignItems="center" gap={2}>
            <TextField
              label="ID Заказа"
              variant="outlined"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              onKeyPress={handleKeyPress}
              sx={{ width: '500px' }}
            />
            <Button
              variant="contained"
              onClick={getOrder}
              disabled={loading}
              startIcon={<SearchIcon />}
              size="large"
              sx={{ height: '56px' }}
            >
              Найти
            </Button>
          </Box>
        </Paper>

        {loading && (
          <Box display="flex" justifyContent="center" mt={4}>
            <CircularProgress />
          </Box>
        )}

        {error && (
          <Typography color="error" align="center" variant="h6" mt={4}>
            {error}
          </Typography>
        )}
        
        <Fade in={!!orderData} timeout={500}>
          <div>
            {orderData && <OrderDetails data={orderData} />}
          </div>
        </Fade>

        {!loading && !error && !orderData && (
           <Typography color="text.secondary" align="center" variant="h6" mt={4}>
            Введите ID заказа, чтобы увидеть информацию
          </Typography>
        )}
      </Container>
    </ThemeProvider>
  );
}

export default App;