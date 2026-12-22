# Validation gates

1. npm install resolves the pinned NexusEngine 0.0.5 package.
2. factory:build creates and saves a real studio-project/2 snapshot.
3. validate reopens it and checks all scene player/finish bindings.
4. unit tests cover grip and campaign state.
5. browser GPU render and actual controls require real-browser testing.
6. physical climb/wall-run/grapple reachability remains a separate acceptance gate.
