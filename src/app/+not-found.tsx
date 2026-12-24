import { Redirect } from 'expo-router';

/** Đường dẫn lạ (bản web đặt ở thư mục con) thì về phòng khách. */
export default function Lost() { return <Redirect href="/" />; }
