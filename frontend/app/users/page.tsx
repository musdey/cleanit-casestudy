'use client';

import React, { useState, useEffect } from 'react';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useRouter } from 'next/navigation';
import {
    AppBar,
    Toolbar,
    IconButton,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Box,
    Container,
    Snackbar,
} from '@mui/material';

interface User {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    isActivated: boolean;
}

export default function UserPage() {
    const router = useRouter();
    const [users, setUsers] = useState<User[]>([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [showToast, setShowToast] = useState(false);
    const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '' });

    const fetchUsers = async () => {
        try {
            const response = await fetch('http://localhost:3000/api/users');
            const data = await response.json();
            setUsers(data);
        } catch (error) {
            console.error('Failed to fetch users:', error);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchUsers();
    }, []);


    const handleCreateUser = async () => {
        try {
            const result = await fetch('http://localhost:3000/api/user', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            setShowToast(true);
            setFormData({ firstName: '', lastName: '', email: '' });
            setOpenDialog(false);
            fetchUsers();
            setTimeout(() => setShowToast(false), 3000);
        } catch (error) {
            console.error('Failed to create user:', error);
        }
    };

    const columns: GridColDef[] = [
        { field: 'firstName', headerName: 'First Name', flex: 1 },
        { field: 'lastName', headerName: 'Last Name', flex: 1 },
        { field: 'email', headerName: 'Email', flex: 1 },
        { field: 'isActivated', headerName: 'Activated', type: 'boolean', flex: 1 },
    ];

    return (
        <Box>
            <AppBar position="static">
                <Toolbar>
                    <IconButton color="inherit" onClick={() => router.back()}>
                        <ArrowBackIcon />
                    </IconButton>
                    <Box sx={{ flexGrow: 1 }} />

                </Toolbar>
            </AppBar>

            <Container sx={{ mt: 4 }}>

                <Box sx={{ height: 400, width: '100%' }}>
                    <DataGrid rows={users} getRowId={(row) => row._id} columns={columns} pageSizeOptions={[5, 10]} />
                </Box>
                <Button color="primary" style={{ float: "right" }} variant="contained" onClick={() => setOpenDialog(true)}>
                    Create User
                </Button>

            </Container>

            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth >
                <DialogTitle>Create New User</DialogTitle>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
                    <TextField
                        style={{ marginTop: "10px" }}
                        label="First Name"
                        value={formData.firstName}
                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    />
                    <TextField
                        label="Last Name"
                        value={formData.lastName}
                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    />
                    <TextField
                        label="Email"
                        type="email"
                        autoComplete='true'
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
                    <Button onClick={handleCreateUser} variant="contained">
                        Create
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={showToast}
                autoHideDuration={5000}
                onClose={() => setShowToast(false)}
                message="User created successfully!"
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