package com.friendsconnect.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme(
                colorScheme = darkColorScheme(
                    primary = Color(0xFF6366F1),
                    secondary = Color(0xFFD946EF),
                    background = Color(0xFF09090B),
                    surface = Color(0xFF18181B),
                )
            ) {
                FriendsConnectNativeApp()
            }
        }
    }
}

@Composable
fun FriendsConnectNativeApp() {
    var loggedIn by remember { mutableStateOf(false) }
    var selectedTab by remember { mutableIntStateOf(0) }

    if (!loggedIn) {
        OtpLoginScreen(onSuccess = { loggedIn = true })
    } else {
        Scaffold(
            bottomBar = {
                NavigationBar {
                    NavigationBarItem(
                        selected = selectedTab == 0,
                        onClick = { selectedTab = 0 },
                        icon = { Icon(Icons.Default.Call, contentDescription = "Connect") },
                        label = { Text("Connect") }
                    )
                    NavigationBarItem(
                        selected = selectedTab == 1,
                        onClick = { selectedTab = 1 },
                        icon = { Icon(Icons.Default.DateRange, contentDescription = "Events") },
                        label = { Text("Events") }
                    )
                    NavigationBarItem(
                        selected = selectedTab == 2,
                        onClick = { selectedTab = 2 },
                        icon = { Icon(Icons.Default.Star, contentDescription = "Celebs") },
                        label = { Text("Celebs") }
                    )
                    NavigationBarItem(
                        selected = selectedTab == 3,
                        onClick = { selectedTab = 3 },
                        icon = { Icon(Icons.Default.SupportAgent, contentDescription = "Support") },
                        label = { Text("Support") }
                    )
                }
            }
        ) { padding ->
            Box(modifier = Modifier.padding(padding).fillMaxSize()) {
                when (selectedTab) {
                    0 -> RandomConnectScreen()
                    1 -> EventsScreen()
                    2 -> CelebritiesScreen()
                    3 -> SupportScreen()
                }
            }
        }
    }
}

@Composable
fun OtpLoginScreen(onSuccess: () -> Unit) {
    var phone by remember { mutableStateOf("+919876543210") }
    var otp by remember { mutableStateOf("123456") }

    Column(
        modifier = Modifier.fillMaxSize().padding(24.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text("Friends Connect", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(8.dp))
        Text("Sign in with your mobile number & OTP", color = Color.Gray)
        Spacer(Modifier.height(24.dp))
        OutlinedTextField(value = phone, onValueChange = { phone = it }, label = { Text("Mobile Number") }, modifier = Modifier.fillMaxWidth())
        Spacer(Modifier.height(12.dp))
        OutlinedTextField(value = otp, onValueChange = { otp = it }, label = { Text("OTP (dev: 123456)") }, modifier = Modifier.fillMaxWidth())
        Spacer(Modifier.height(20.dp))
        Button(onClick = onSuccess, modifier = Modifier.fillMaxWidth()) {
            Text("Verify OTP & Continue")
        }
    }
}

@Composable
fun RandomConnectScreen() {
    var status by remember { mutableStateOf("Tap below to find an online friend") }
    Column(
        modifier = Modifier.fillMaxSize().padding(24.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text("Random Friends Audio Call", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(12.dp))
        Text(status, color = Color.LightGray)
        Spacer(Modifier.height(24.dp))
        Button(onClick = { status = "Connected via LiveKit room random-audio-01" }) {
            Text("Connect Random Friend")
        }
    }
}

@Composable
fun EventsScreen() {
    Column(modifier = Modifier.fillMaxSize().padding(20.dp)) {
        Text("Events Near You", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(12.dp))
        Card(modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text("Kochi Sunset Music Festival 2026", fontWeight = FontWeight.Bold)
                Text("Marine Drive, Kochi • General ₹499", color = Color.LightGray)
            }
        }
    }
}

@Composable
fun CelebritiesScreen() {
    Column(modifier = Modifier.fillMaxSize().padding(20.dp)) {
        Text("Celebrities (Premium)", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(12.dp))
        Card(modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text("Riya Varma • Singer & Actor", fontWeight = FontWeight.Bold)
                Text("Audio & Video calls available for Premium users", color = Color.LightGray)
            }
        }
    }
}

@Composable
fun SupportScreen() {
    Column(modifier = Modifier.fillMaxSize().padding(20.dp)) {
        Text("24/7 Customer Care", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(12.dp))
        Button(onClick = {}, modifier = Modifier.fillMaxWidth()) { Text("Start Text Chat") }
        Spacer(Modifier.height(10.dp))
        OutlinedButton(onClick = {}, modifier = Modifier.fillMaxWidth()) { Text("Start Audio Support Call") }
    }
}
