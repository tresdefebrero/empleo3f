import { renderSocialCard, socialCardData } from "./social-card";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string[] }> },
) {
  const data = await socialCardData((await params).slug);
  if (!data)
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  return renderSocialCard(
    data,
    new URL(request.url).searchParams.get("formato") === "historia",
  );
}
