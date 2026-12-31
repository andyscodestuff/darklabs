export default {
    async scheduled() {
        const response = await fetch("https://darklabs.pages.dev/api/clean-up")
        const result = await response.text()
        console.log(result)
        if (!response.ok) {throw new Error(result)}
    }
}
