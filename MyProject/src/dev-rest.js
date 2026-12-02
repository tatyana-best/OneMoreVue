import './bitrix24-rest.js'; //don't forget comment it!!!
const BX24 = window.BX24; //don't forget comment it!!!

const auth = {
    access_token: "0bb70f6b00969876009659020000013b4038071bd30bedb24aef65d7933d59905dd959",
    domain: "devcrm.vektortool.com",
    expires_in: 1796192013249,
    member_id: "4a681e4fcc9003188ac937404fb1b616",
    refresh_token: "fb35376b00969876009659020000013b403807f93be05f13a3c7de485660fbfbd00c1a"
}

if (BX24 && typeof BX24.initAuth == "function") BX24.initAuth({
    client_id: "local.6b0f902bab3f04.34879455",
    client_secret: "B6BVXTcl0w7x9zKDIzWqbOFNjLt23eepxvRch6JNSn7BkuUKdn",

    ...auth,
    placement: "DEFAULT",
    // placement: "CRM_LEAD_DETAIL_TAB",
    // placement_options: {
    //    ID: 42036
    // }
});
