export function AboutPage() {
  return (
    <>
      <h1>About</h1>
      <div className="card">
        <p>
          A React + Express monorepo. The web app and the API share request and response schemas
          through <code>@app/shared</code>, so a change to a contract fails the type check on both
          sides.
        </p>
      </div>
    </>
  );
}
