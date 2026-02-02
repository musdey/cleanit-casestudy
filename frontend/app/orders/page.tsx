/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { useState, useEffect } from 'react';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useRouter } from 'next/navigation';
import {
    AppBar,
    Toolbar,
    IconButton,
    Box,
    Container,
    ToggleButton,
    ToggleButtonGroup,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    Autocomplete,
    Typography,
    Snackbar,
    Switch,
    FormControlLabel,
} from '@mui/material';

interface User {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    isActivated: boolean;
}

interface CustomerId {
    firstName: string;
    lastName: string;
}

interface Order {
    _id: string;
    customerId: CustomerId;
    productsList: Product[];
    status: 'received' | 'cleaned' | 'pickedup';
    orderNumber: string;
    createdAt: Date;
}

interface Product {
    name: string;
    color: string;
    number: number;
}

export default function OrderPage() {
    const router = useRouter();
    const [orders, setOrders] = useState<Order[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [formData, setFormData] = useState({ userId: '', productsList: [] as Product[] });
    const [orderNumber, setOrderNumber] = useState<number>(1);
    const [snackBarMessage, setSnackBarMessage] = useState<string>('');
    const [showToast, setShowToast] = useState(false);
    const [showFinishedOrders, setShowFinishedOrders] = useState(false);
    const [oldOrder, setOldOrder] = useState(false);
    const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
    const [openProductDialog, setOpenProductDialog] = useState(false);
    // Debounce usecase: Instead of fetching all users at once and on every keystroke, fetch users after user stops typing for 300ms
    const [userSearch, setUserSearch] = useState('');

    // This is the original fetchUsers function where alle users are fetched at once
    // const fetchUsers = async () => {
    //     try {
    //         const response = await fetch('http://localhost:3000/api/users');
    //         const data = await response.json();
    //         setUsers(data);
    //     } catch (error) {
    //         console.error('Failed to fetch users:', error);
    //     }
    // };

    useEffect(() => {
        const timeout = setTimeout(() => {
            if (userSearch.trim()) {
                fetch(`http://localhost:3000/api/users?search=${userSearch}`)
                    .then(res => res.json())
                    .then(data => setUsers(data));
            }
        }, 400);

        return () => clearTimeout(timeout);
    }, [userSearch]);

    const fetchOldOrders = async () => {
        try {
            const response = await fetch('http://localhost:3000/api/orders?old=true');
            const data = await response.json();
            setOrders(data);
            setOldOrder(true);
        } catch (error) {
            console.error('Failed to fetch orders:', error);
        }
    }

    const fetchOrders = async () => {
        try {
            const url = 'http://localhost:3000/api/orders';
            const response = await fetch(url);
            const data = await response.json();
            setOrders(data);
            setOldOrder(false);
            const lastOrderNumber = data[data.length - 1]?.productsList[data[data.length - 1].productsList.length - 1]?.number ?? 0;
            const nextNumber = Number(lastOrderNumber) + 1;
            setOrderNumber(nextNumber);
        } catch (error) {
            console.error('Failed to fetch orders:', error);
        }
    };

    const handleCreateOrder = async () => {
        try {
            await fetch('http://localhost:3000/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            setSnackBarMessage('Order created successfully!');
            setFormData({ userId: '', productsList: [] });
            setOpenDialog(false);
            fetchOrders();
            setTimeout(() => setShowToast(false), 3000);
        } catch (error) {
            console.error('Failed to create user:', error);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const updateOrder = async (orderId: string, newStatus: string) => {
        try {
            const response = await fetch(`http://localhost:3000/api/orders/${orderId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus }),
            });
            if (!response.ok) {
                setSnackBarMessage('Failed to update order status.');
                setShowToast(true);
                return;
            }
            if (newStatus === 'cleaned') {
                setSnackBarMessage('Order marked as cleaned. Customer notified!');
            } else {
                setSnackBarMessage('Order status updated successfully!');
            }
            setShowToast(true);
            setTimeout(() => setShowToast(false), 3000);
        } catch (error) {
            console.error('Failed to update order:', error);
            throw error;
        }
    };

    const handleStatusChange = (orderId: string, newStatus: string) => {
        const currentOrder = orders.find(order => order._id === orderId);

        if (currentOrder) {
            if (newStatus === "received" && currentOrder.status === "cleaned") {
                console.error('Cannot set status to "received" after it has been "cleaned".');
                return;
            }
            if (newStatus === "cleaned" && currentOrder.status === "pickedup") {
                console.error('Cannot set status to "cleaned" after it has been "pickedup".');
                return;
            }

            if (newStatus === "received" && currentOrder.status === "pickedup") {
                console.error('Cannot set status to "received" before it has been "pickedup".');
                return;
            }

            if (newStatus === "pickedup" && currentOrder.status !== "cleaned") {
                console.error('Cannot set status to "pickedup" before it has been "cleaned".');
                return;
            }

            if (newStatus === "cleaned" || newStatus === "pickedup") {
                updateOrder(orderId, newStatus)
            }

            setOrders(orders.map(order =>
                order._id === orderId ? { ...order, status: newStatus as 'received' | 'cleaned' | 'pickedup' } : order
            ));
        }
    };

    const columns: GridColDef[] = [
        {
            field: '_id',
            headerName: 'ID',
            flex: 1,
            valueFormatter: (value: string) => value.slice(-4)
        },
        {
            field: 'customerId',
            headerName: 'Customer Name',
            flex: 1,
            valueGetter: (row: CustomerId) => `${row.firstName} ${row.lastName}`
        },
        {
            field: 'productsList',
            headerName: 'Products + Order Number',
            flex: 1,
            valueGetter: (value: Product[]) => {
                if (!value) return value;
                return value.map((product: Product) => `${product.name} (${product.color}) -      ${product.number} `).join('\n ');
            },
            renderCell: (cellValues) => {
                return (
                    <Typography >
                        {cellValues.value?.split('\n').slice(0, 1).join('\n')}
                        {cellValues.value?.split('\n').length > 1 && (
                            <Button size="small" onClick={() => {
                                // Store the product data for the detail dialog
                                setSelectedProducts(cellValues.row.productsList);
                                setOpenProductDialog(true);

                            }}>
                                (..more)
                            </Button>
                        )}
                    </Typography>
                )
            }
        },
        {
            field: 'status',
            headerName: 'Status',
            width: 300,
            renderCell: (params) => (
                <ToggleButtonGroup
                    value={params.row.status}
                    exclusive
                    onChange={(_, newStatus) => newStatus && handleStatusChange(params.row._id, newStatus)}
                    size="small"
                >
                    <ToggleButton value="received">Received</ToggleButton>
                    <ToggleButton value="cleaned">Cleaned</ToggleButton>
                    <ToggleButton value="pickedup">Picked Up</ToggleButton>
                </ToggleButtonGroup>
            ),
        },
    ];

    return (
        <Box>
            <AppBar position="static">
                <Toolbar>
                    <IconButton color="inherit" onClick={() => router.back()}>
                        <ArrowBackIcon />
                    </IconButton>
                </Toolbar>
            </AppBar>

            <Container sx={{ mt: 4 }}>
                <Box sx={{ height: 600, width: '100%' }}>
                    <div style={{ display: "flex", justifyContent: "end" }}>
                        <FormControlLabel
                            style={{ alignSelf: "end" }}
                            control={
                                <Switch
                                    checked={showFinishedOrders}
                                    onChange={(event) => {
                                        if (event.target.checked) {
                                            fetchOldOrders();
                                        } else {
                                            fetchOrders();
                                        }
                                        setShowFinishedOrders(event.target.checked);
                                    }}
                                />
                            }
                            label="Show finished orders"
                        />
                    </div>

                    <DataGrid
                        rows={orders}
                        getRowId={(row) => row._id}
                        columns={columns}
                        pageSizeOptions={[5, 10]}
                        sx={{
                            '& .MuiDataGrid-cell': {
                                alignContent: 'center',
                            },
                        }}
                    />
                </Box>
                <Button disabled={oldOrder} color="primary" style={{ marginTop: "50px", float: "right" }} variant="contained" onClick={() => setOpenDialog(true)}>
                    Create Order
                </Button>
            </Container>

            {/* Dialog for viewing order details */}
            <Dialog open={openProductDialog} onClose={() => setOpenProductDialog(false)} maxWidth="sm" fullWidth >
                <DialogTitle>Order Products Detail</DialogTitle>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
                    {selectedProducts.map((product, index) => (
                        <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <TextField
                                label="Product Name"
                                value={product.name}
                                disabled
                                style={{ width: 150, marginTop: '15px' }}
                            />
                            <TextField
                                label="Color"
                                value={product.color}
                                disabled
                                style={{ width: 150 }}
                            />
                            <TextField
                                label="Number"
                                type="number"
                                disabled
                                value={product.number}
                                sx={{ width: 80, textAlign: 'center' }}
                            />
                        </Box>
                    ))}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenProductDialog(false)}>Close</Button>
                </DialogActions>
            </Dialog>
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth >
                <DialogTitle>Create New Order</DialogTitle>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>

                    <Autocomplete
                        style={{ marginTop: "15px" }}
                        options={users}
                        getOptionLabel={(option) => `${option.firstName} ${option.lastName}`}
                        onInputChange={(_, value) => setUserSearch(value)}
                        renderInput={(params) => (
                            <TextField {...params} label="Select Customer" />
                        )}
                        onChange={(_, value) => {
                            setFormData({ ...formData, userId: value?._id || '' });
                        }}
                    />

                    {formData.productsList.length === 0 && (
                        <Button
                            variant="outlined"
                            onClick={() => {
                                setFormData({
                                    ...formData,
                                    productsList: [{ name: '', color: '', number: orderNumber }],
                                });
                            }}
                        >
                            Add Product
                        </Button>
                    )}
                    {formData.productsList.map((product, index) => (
                        <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Autocomplete
                                style={{ width: 150 }}
                                options={['Shirt', 'Pants', 'Jacket', 'Dress', 'Skirt']}
                                value={product.name}
                                onChange={(_, value) => {
                                    const newProductsList = [...formData.productsList];
                                    newProductsList[index] = { ...newProductsList[index], name: value || '' };
                                    setFormData({ ...formData, productsList: newProductsList });
                                }}
                                renderInput={(params) => <TextField {...params} label="Product Name" />}
                            />
                            <Autocomplete
                                style={{ width: 150 }}
                                options={['Red', 'Blue', 'Green', 'Yellow', 'Black', 'White']}
                                value={product.color}
                                onChange={(_, value) => {
                                    const newProductsList = [...formData.productsList];
                                    newProductsList[index] = { ...newProductsList[index], color: value || '' };
                                    setFormData({ ...formData, productsList: newProductsList });
                                }}
                                renderInput={(params) => <TextField {...params} label="Color" />}
                            />
                            <TextField
                                label="Number"
                                type="number"
                                disabled
                                value={product.number}
                                sx={{ width: 80, textAlign: 'center' }}

                            />
                            <Button
                                variant="outlined"
                                onClick={() => {
                                    const nextNumber = Number(orderNumber) + 1;
                                    setOrderNumber(nextNumber);
                                    console.log('Next order number:', nextNumber);
                                    setFormData({
                                        ...formData,
                                        productsList: [...formData.productsList, { name: '', color: '', number: nextNumber }],
                                    });
                                }}
                            >
                                +
                            </Button>
                        </Box>
                    ))}

                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
                    <Button onClick={handleCreateOrder} variant="contained">
                        Create
                    </Button>
                </DialogActions>
            </Dialog>
            <Snackbar
                open={showToast}
                autoHideDuration={5000}
                onClose={() => setShowToast(false)}
                message={snackBarMessage}
                anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
                action={
                    <Button color="inherit" size="small" onClick={() => setShowToast(false)}>
                        CLOSE
                    </Button>
                }
            />
        </Box>
    );
}
