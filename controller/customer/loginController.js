const session = require('express-session');
const loginDB = require('../../model/customer/loginDB');

// Regex validation chuẩn hiện nay
const usernameRegex = /^[a-zA-Z0-9_]{6,20}$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=<>?{}[\]~]).{8,}$/;

// ========== LOGIN ==========
let viewLogin = (req, res) => {
    res.clearCookie('dataLogin');
    res.render('customer/loginCustomer.ejs', {layout: 'customer/loginCustomer.ejs', dataLogin: ''});
}

let postLogin = (req, res) => {
    const { taiKhoan, password } = req.body;

    // Validation username
    if (!usernameRegex.test(taiKhoan)) {
        return res.render('customer/loginCustomer.ejs', {
            layout: 'customer/loginCustomer.ejs',
            dataLogin: 'Tài khoản không hợp lệ (6-20 ký tự, chỉ gồm chữ, số, dấu _)'
        });
    }

    // Validation password
    if (!passwordRegex.test(password)) {
        return res.render('customer/loginCustomer.ejs', {
            layout: 'customer/loginCustomer.ejs',
            dataLogin: 'Mật khẩu không hợp lệ (tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt)'
        });
    }

    loginDB.selectLogin(function(data){
        if(!data[0]){
            return res.render('customer/loginCustomer.ejs', { 
                layout: 'customer/loginCustomer.ejs', 
                dataLogin: 'Sai tài khoản hoặc mật khẩu'
            });
        }

        // KIỂM TRA TÀI KHOẢN KHÓA
        if (data[0].TrangThai == 0) {
            return res.render('customer/loginCustomer.ejs', { 
                layout: 'customer/loginCustomer.ejs', 
                dataLogin: 'Tài khoản đã bị khóa, vui lòng liên hệ Admin'
            });
        }

        // Nếu hợp lệ → cho đăng nhập
        res.cookie('dataLogin', data[0], { httpOnly: true });
        res.redirect('/customer/home');

    }, taiKhoan, password);
} 


// ========== SIGN UP ==========
let viewSignup = (req, res) => {
    req.session.isLogin = false;
    res.clearCookie('dataLogin');
    res.render('customer/signUpCustomer.ejs', {layout: 'customer/signUpCustomer.ejs', dataLogin: ''});
}

let postSignup = (req, res) => {
    const { usename, password, password_repeat, checkboxx } = req.body;

    // Username validation
    if (!usernameRegex.test(usename)) {
        return res.render('customer/signUpCustomer.ejs', {
            layout: 'customer/signUpCustomer.ejs',
            dataLogin: 'Tài khoản không hợp lệ (6-20 ký tự, chỉ gồm chữ, số, dấu _)'
        });
    }

    // Password validation
    if (!passwordRegex.test(password)) {
        return res.render('customer/signUpCustomer.ejs', {
            layout: 'customer/signUpCustomer.ejs',
            dataLogin: 'Mật khẩu phải tối thiểu 8 ký tự, có chữ hoa, chữ thường, số và ký tự đặc biệt'
        });
    }

    // Confirm password
    if (password !== password_repeat) {
        return res.render('customer/signUpCustomer.ejs', {
            layout: 'customer/signUpCustomer.ejs',
            dataLogin: 'Mật khẩu nhập lại không đúng'
        });
    }

    // Accept terms
    if (checkboxx !== 'yes') {
        return res.render('customer/signUpCustomer.ejs', {
            layout: 'customer/signUpCustomer.ejs',
            dataLogin: 'Bạn cần đồng ý với điều khoản'
        });
    }

    loginDB.postSignUp(function(data){
        res.redirect('/customer/login');
    }, usename, password);
}


// ========== CHANGE PASSWORD ==========
let changePass = (req, res) => {
    res.render('customer/changePass.ejs', {layout: 'customer/changePass.ejs'});
}

let postChangePass = (req, res) => {
    const { password_old, password, password_repeat } = req.body;

    // Validation new password
    if (!passwordRegex.test(password)) {
        return res.send('Mật khẩu mới không hợp lệ (tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt)');
    }

    if (password !== password_repeat) {
        return res.send('Mật khẩu nhập lại không khớp');
    }

    loginDB.isPass((data) => {

        if (!data[0]){
            return res.send('Sai mật khẩu cũ');
        }

        loginDB.postChangePass((dataChange) => {
            res.redirect('/customer/login');
        }, password, req.session.IDTK)

    }, req.session.IDTK, password_old)
}

module.exports = {
    viewLogin,
    postLogin,
    viewSignup,
    postSignup,
    changePass,
    postChangePass
};
