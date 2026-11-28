import Link from "next/link"
import { PageBanner } from "@/components/site-content"

export default function NotFound() {
  return <><PageBanner label="404" title="Page not found" description="This address does not point to an Alpha Systems page." /><div className="shell page-body"><Link className="action primary" href="/">Return home</Link></div></>
}
