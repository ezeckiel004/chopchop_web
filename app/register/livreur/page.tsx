import { redirect } from "next/navigation";

export default function RegisterLivreurRedirectPage() {
  redirect("/register?type=livreur");
}
