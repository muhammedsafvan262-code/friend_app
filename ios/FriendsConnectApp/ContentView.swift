import SwiftUI

struct ContentView: View {
    @State private var isAuthenticated = false
    @State private var phone = "+919876543210"
    @State private var otp = "123456"

    var body: some View {
        if !isAuthenticated {
            VStack(spacing: 16) {
                Text("Friends Connect")
                    .font(.largeTitle.bold())
                Text("Sign in with your mobile number & OTP")
                    .foregroundColor(.secondary)
                TextField("Mobile Number", text: $phone)
                    .textFieldStyle(.roundedBorder)
                TextField("OTP (dev: 123456)", text: $otp)
                    .textFieldStyle(.roundedBorder)
                Button("Verify OTP & Continue") {
                    isAuthenticated = true
                }
                .buttonStyle(.borderedProminent)
            }
            .padding(24)
        } else {
            TabView {
                RandomConnectView()
                    .tabItem { Label("Connect", systemImage: "phone.fill") }
                EventsView()
                    .tabItem { Label("Events", systemImage: "calendar") }
                CelebritiesView()
                    .tabItem { Label("Celebs", systemImage: "sparkles") }
                SupportView()
                    .tabItem { Label("Support", systemImage: "headphones") }
            }
        }
    }
}

struct RandomConnectView: View {
    @State private var status = "Tap below to find an online friend"

    var body: some View {
        VStack(spacing: 20) {
            Image(systemName: "waveform.circle.fill")
                .font(.system(size: 72))
                .foregroundColor(.indigo)
            Text("Random Friends Audio Call")
                .font(.title2.bold())
            Text(status).foregroundColor(.secondary)
            Button("Connect Random Friend") {
                status = "Matched! Joining LiveKit audio room..."
            }
            .buttonStyle(.borderedProminent)
        }
        .padding()
    }
}

struct EventsView: View {
    var body: some View {
        NavigationStack {
            List {
                VStack(alignment: .leading, spacing: 4) {
                    Text("Kochi Sunset Music Festival 2026").font(.headline)
                    Text("Marine Drive, Kochi • General ₹499").font(.caption).foregroundColor(.secondary)
                }
                VStack(alignment: .leading, spacing: 4) {
                    Text("Kozhikode Food & Creators Meetup").font(.headline)
                    Text("Beach Road Arena • Standard ₹299").font(.caption).foregroundColor(.secondary)
                }
            }
            .navigationTitle("Events Near You")
        }
    }
}

struct CelebritiesView: View {
    var body: some View {
        NavigationStack {
            List {
                VStack(alignment: .leading, spacing: 6) {
                    Text("Riya Varma • Singer & Actor").font(.headline)
                    Text("Premium Audio & Video calls enabled").font(.caption).foregroundColor(.pink)
                }
                VStack(alignment: .leading, spacing: 6) {
                    Text("Karthik Raj • Creator & Comedian").font(.headline)
                    Text("Premium Audio & Video calls enabled").font(.caption).foregroundColor(.pink)
                }
            }
            .navigationTitle("Celebrities")
        }
    }
}

struct SupportView: View {
    var body: some View {
        VStack(spacing: 16) {
            Image(systemName: "headphones.circle.fill")
                .font(.system(size: 64))
                .foregroundColor(.orange)
            Text("24/7 Customer Care").font(.title2.bold())
            Button("Start Text Chat") {}
                .buttonStyle(.borderedProminent)
            Button("Start Audio Support Call") {}
                .buttonStyle(.bordered)
        }
        .padding()
    }
}
