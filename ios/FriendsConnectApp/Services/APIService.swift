import Foundation

final class APIService {
    static let shared = APIService()
    var baseURL = "http://localhost:4000"
    var accessToken: String?

    func requestOTP(phone: String) async throws {
        guard let url = URL(string: "\(baseURL)/auth/request-otp") else { return }
        var req = URLRequest(url: url)
        req.httpMethod = "POST"
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        req.httpBody = try JSONEncoder().encode(["phone": phone])
        _ = try await URLSession.shared.data(for: req)
    }
}
