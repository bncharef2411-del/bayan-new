import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function ParentsList() {
    const [parents, setParents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetch('/api/parents', {
            headers: { 'Authorization': Bearer ${localStorage.getItem('token')} } // إذا كنت تستخدم JWT
        })
            .then(res => res.json())
            .then(data => {
                setParents(data);
                setLoading(false);
            })
            .catch(err => {
                setError('حدث خطأ في جلب البيانات');
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="text-center mt-5">جاري التحميل...</div>;
    if (error) return <div className="alert alert-danger mt-5">{error}</div>;

    return (
        <div className="container mt-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>قائمة أولياء الأمور</h2>
                <Link to="/parents/new" className="btn btn-primary">إضافة ولي أمر</Link>
            </div>
            <table className="table table-striped table-hover">
                <thead className="table-dark">
                    <tr>
                        <th>الاسم</th>
                        <th>البريد الإلكتروني</th>
                        <th>الهاتف</th>
                        <th>الإجراءات</th>
                    </tr>
                </thead>
                <tbody>
                    {parents.length === 0 ? (
                        <tr><td colSpan="4" className="text-center">لا يوجد أولياء أمور مسجلين</td></tr>
                    ) : (
                        parents.map(parent => (
                            <tr key={parent._id}>
                                <td>{parent.name}</td>
                                <td>{parent.email}</td>
                                <td>{parent.phone || '-'}</td>
                                <td>
                                    <Link to={/parents/} className="btn btn-sm btn-info me-2">عرض</Link>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default ParentsList;
