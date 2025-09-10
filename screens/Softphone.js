import React, { useEffect } from 'react';
import { View, Button, Text } from 'react-native';
import PjSip from 'react-native-pjsip';

export default function Softphone() {
  useEffect(() => {
    const config = {
      username: '102',
      domain: 'smabvpbx.vpbx.iewc.co.za',
      password: 'Mpho2Vict@1',
      transport: 'tcp',
      proxy: ['sip:smabvpbx.vpbx.iewc.co.za:5060'],
      registrar: 'sip:smabvpbx.vpbx.iewc.co.za',
    };

    PjSip.init();
    PjSip.connect(config);

    PjSip.on('registration_changed', (e) => {
      console.log('SIP Registered:', e);
    });

    PjSip.on('call_received', (e) => {
      console.log('Incoming call:', e);
      PjSip.answerCall(e.callId, true);
    });

    return () => {
      PjSip.destroy();
    };
  }, []);

  const makeCall = () => {
    PjSip.makeCall('sip:111@smabvpbx.vpbx.iewc.co.za');
  };

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ color: '#fff', fontSize: 18, marginBottom: 20 }}>Native Softphone</Text>
      <Button title="Call 102" onPress={makeCall} />
    </View>
  );
}
